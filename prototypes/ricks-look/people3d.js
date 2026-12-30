// Rigged 3D people for the Ricks look (george, 28 Dec 2026: "presumably our characters could be models too? this is worth
// a/b testing if feasible"). The model3d arm of the `character` test; the flat sticky.js figures are the other arm.
//
//   import * as P3 from '../../prototypes/ricks-look/people3d.js';
//   await P3.load(THREE, ['Gardener_Male_01', 'Wood_Male_01']);
//   const c = P3.person(THREE, makeSticky(THREE, spec), 'Gardener_Male_01');   // same calls as a sticky: place, walkTo, hand,
//   X.addCast(c);                                                              // handWorld, setTalk, setLight, root, head, body
//   inkClass(c.root, 'silhouette');  and leave c.root OUT of TN.wrapScene's skip list (people take the world's two-tone light)
//
// How it works: the sticky you pass in is never drawn. It still works out every pose, so any shot written for the flat
// characters runs unchanged: the person stands where it stands, plays a motion-captured clip for the pose, reaches its own
// hands to the sticky's hand targets (two-bone IK, leaning in when the target is out of reach) and turns its head to the
// lens. Faces use ARKit shapes: the sticky expression names, blinks, and a mouth that follows setTalk() / talkLevel().
// Everything is a pure function of t, so frames can render out of order on the runners.
// Steady motion (george, 28 Dec 2026: "there was a bit of glitching on the 3d realistic humans"): a shot that switches pose
// moves a flat figure's arm in one frame, which reads as a pop here but as a glitch on a real body. The page MUST wrap its per-frame
// pose code, so the pose is averaged over the frames around t and a switch becomes a quick move:
//   P3.steady(CAST, t, shotStart, (tt) => poseShot(si, tt));  poseShot(si, t);  P3.settle(CAST);  L.render();
// tools/check_steady.cjs (run by tools/qa.py) fails a page whose people still jump.
//   o.clip: play this clip instead of the pose's own (CLIPS below)   o.look3d: 0-1 how far the head turns to the lens (0.8)
// Models: Microsoft Rocketbox (MIT, models/people/LICENSE.md), packed by tools/people-pack/pack.mjs. 115 people exist (police,
// pilots, medics, soldiers, footballers, builders, business, children): pack more as a story needs them.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { seqAt } from './sticky.js';

const DIR = new URL('./models/people/', import.meta.url).href;
const LIB = {}; let CL = null;
export async function load(THREE, names) {
  if (!CL) { const [m, b] = await Promise.all([fetch(DIR + 'clips.json').then((r) => r.json()), fetch(DIR + 'clips.bin').then((r) => r.arrayBuffer())]); CL = { ...m, data: new Int16Array(b), W: 4 * m.bones.length + 3 }; }
  const L = new GLTFLoader(); await Promise.all(names.filter((n) => !LIB[n]).map(async (n) => { LIB[n] = (await L.loadAsync(DIR + n + '.glb')).scene; })); }

// sticky pose -> clip. Poses that mean something with the hands take them from the sticky (HANDS).
const CLIPS = { idle: 'idle', sway: 'idle2', attention: 'breathe', walk: 'walk', run: 'run', sit: 'sit', sitHold: 'sit', row: 'sit', kneel: 'crouch', cheer: 'cheer', shrug: 'shrug', wave: 'wave', chin: 'think', slump: 'idle2', talk: 'talk', laugh: 'laugh', clap: 'clap' };
const HANDS = new Set(['raise', 'drink', 'point', 'offer', 'signPoint', 'lean', 'pointup', 'hold', 'hips', 'head', 'brow', 'grab', 'throw', 'clutch', 'sword', 'climb', 'telescope', 'toast', 'salute', 'slam', 'wag', 'gavel', 'row', 'sitHold', 'broom', 'wash', 'wrap', 'cover', 'stop']);
const lr = (k, v, w = v) => ({ [k + 'Left']: v, [k + 'Right']: w }), mix = (...a) => Object.assign({}, ...a);
// Smiles (george, 29 Dec 2026: "mouths look strange when smiling"): on these models CheekSquint, MouthStretch and MouthUpperUp pull the corners DOWN,
// and MouthSmile only lifts the lip. The corners go up with MouthPress and a negative MouthFrown. Look at prototypes/smile-test/people.html after any change.
const smile = (s, press, up, side = 1) => mix(lr('MouthSmile', s, s * side), lr('MouthPress', press, press * side), lr('MouthFrown', -up, -up * side));
export const FACES = {
  neutral: {}, focus: mix(lr('BrowDown', 0.75), lr('EyeSquint', 0.45), lr('MouthPress', 0.4)),
  grit: mix(lr('BrowDown', 1), lr('NoseSneer', 0.6), lr('MouthStretch', 0.8), lr('MouthUpperUp', 0.45), lr('MouthLowerDown', 0.6), lr('EyeSquint', 0.5)),
  happy: mix(smile(0.65, 0.4, 0.55), lr('EyeSquint', 0.25), lr('MouthLowerDown', 0.12), lr('BrowOuterUp', 0.2)), kind: mix(smile(0.45, 0.35, 0.38), lr('EyeSquint', 0.15), { BrowInnerUp: 0.12 }),
  grin: mix(smile(0.8, 0.2, 0.85), lr('MouthUpperUp', 0.28), lr('MouthLowerDown', 0.25), lr('EyeSquint', 0.35), lr('BrowOuterUp', 0.3), { JawOpen: 0.1 }),
  laugh: mix(smile(0.9, 0.1, 0.95), lr('EyeSquint', 0.7), lr('MouthUpperUp', 0.25), lr('BrowOuterUp', 0.3), { JawOpen: 0.36 }),
  smug: mix(smile(0.75, 0.6, 0.6, 0.2), lr('BrowOuterUp', 0, 0.8), lr('EyeSquint', 0.4), lr('BrowDown', 0.3, 0)),
  sceptical: mix(lr('BrowDown', 0.9, 0), lr('BrowOuterUp', 0, 1.1), lr('MouthFrown', 0.5), lr('MouthPress', 0.4), { MouthLeft: 0.3 }),
  surprised: mix(lr('BrowOuterUp', 1), lr('EyeWide', 1), { BrowInnerUp: 1, JawOpen: 0.38, MouthFunnel: 0.25 }), shock: mix(lr('BrowOuterUp', 1.1), lr('EyeWide', 1.2), { BrowInnerUp: 1.1, JawOpen: 0.75 }),
  worried: mix(lr('MouthFrown', 0.7), lr('EyeWide', 0.4), lr('MouthStretch', 0.4), { BrowInnerUp: 1.2 }), sad: mix(lr('MouthFrown', 1), lr('EyeSquint', 0.3), { BrowInnerUp: 1.2, MouthPucker: 0.15 }),
  angry: mix(lr('BrowDown', 1.2), lr('NoseSneer', 0.8), lr('MouthFrown', 0.6), lr('MouthPress', 0.6), lr('EyeSquint', 0.4)),
  pain: mix(lr('BrowDown', 1), lr('EyeSquint', 1), lr('NoseSneer', 0.9), lr('MouthStretch', 0.9), lr('MouthLowerDown', 0.6), { JawOpen: 0.2, BrowInnerUp: 0.6 }),
  bored: mix(lr('EyeBlink', 0.4), lr('MouthFrown', 0.35)), sleepy: mix(lr('EyeBlink', 0.6), { JawOpen: 0.08 }), fever: mix(lr('EyeBlink', 0.45), lr('MouthFrown', 0.6), { BrowInnerUp: 0.9, JawOpen: 0.15 }) };

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), h01 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
// ---- steady motion: see the header ----
const SPAN = 7, UPPER = /Spine|Neck|Head|Clavicle|Arm|Hand|Finger|Forearm|UpperArm/, JOLT = 0.3;   // JOLT: radians a big joint may turn in one frame before it counts as a pose switch
export function steady(cast, t, from, pose) {
  const people = cast.filter((c) => c.is3d); people.forEach((c) => (c.samples = [])); if (!people.length) return;
  pose(t + 1 / 30); pose(t);   // two passes so walkTo knows how fast each walk goes before any pose counts
  for (let k = -SPAN; k <= SPAN; k++) { const tt = t + k / 30; if (k === 0 || tt < from - 1e-6) continue; pose(tt); for (const c of people) if (c.root.visible) c.samples.push({ k, ...c.capture() }); } }
export function settle(cast) { for (const c of cast) if (c.is3d && c.root.visible && c.samples) c.steadyPose(); }
const GAIN = 1.35;   // scanned faces under-act: push every shape past life
let COUNT = 0;
export function person(THREE, puppet, name, spec = {}) {
  if (!LIB[name]) throw new Error(`people3d: load('${name}') first`);
  const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), seed = spec.seed ?? ++COUNT, SC = 0.01 * (spec.scale ?? 1), FZ = 0.55;
  const root = new THREE.Group(), rig = SkeletonUtils.clone(LIB[name]); rig.scale.setScalar(SC); root.add(rig);
  const head = new THREE.Object3D(); root.add(head);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13 * (spec.headScale ?? 1.18), 8, 6), new THREE.MeshBasicMaterial({ visible: false })); m.userData.noDepth = m.userData.noInk = m.userData.noFit = true; head.add(m); }   // never drawn: tells tools/check_overlap.cjs how big the head is
    // follows the head bone; shots reset head.rotation, so it is not the bone itself
  const B = {}, faces = []; rig.traverse((o) => { if (o.name.startsWith('Bip01') && !o.isMesh) B[o.name.replace('Bip01_', '')] = o;
    if (o.isSkinnedMesh) { o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.material = o.material.clone(); const m = o.material; m.roughness = 0.85; m.metalness = 0; if (m.name.includes('opacity')) { m.transparent = false; m.alphaTest = 0.4; m.side = THREE.DoubleSide; }
      if (spec.tint && spec.tint[m.name]) m.color.set(spec.tint[m.name]); if (o.morphTargetDictionary) faces.push(o); } });
  // heads a little over life size: faces have to read on a phone next to a 100 px caption
  B.Head.scale.setScalar(spec.headScale ?? 1.18);
  const grips = {}; for (const s of ['L', 'R']) { const g = new THREE.Group(); g.scale.setScalar(1 / SC); B[s + '_Hand'].add(g); g.position.set(8.5, 3, 0); grips[s] = g; }
  const rest = Object.fromEntries(Object.entries(B).map(([k, b]) => [k, b.quaternion.clone()])), SHH = [0.13, 0.07];
  root.updateMatrixWorld(true);
  const fwdHead = V().set(0, 0, 1).applyQuaternion(B.Head.getWorldQuaternion(Q()).invert());
  const bones = CL.bones.map((n) => B[n.replace('Bip01_', '')] || B[n]);
  const qa = Q(), qb = Q(), qc = Q(), qd = Q(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V();
  // one clip sampled at a (fractional) frame, blended over the current pose by w
  function sample(clip, f, w) { const c = CL.clips[clip] || CL.clips.idle, N = c.frames - 1; f = ((f % N) + N) % N; const i = Math.floor(f), k = f - i, a = c.off + i * CL.W, b = a + CL.W, D = CL.data;
    bones.forEach((o, j) => { if (!o) return; qa.set(D[a + j * 4], D[a + j * 4 + 1], D[a + j * 4 + 2], D[a + j * 4 + 3]).normalize(); qb.set(D[b + j * 4], D[b + j * 4 + 1], D[b + j * 4 + 2], D[b + j * 4 + 3]).normalize(); qa.slerp(qb, k); if (w >= 1) o.quaternion.copy(qa); else o.quaternion.slerp(qa, w); });
    const p = a + CL.bones.length * 4, q = b + CL.bones.length * 4; v1.set(D[p] + (D[q] - D[p]) * k, D[p + 1] + (D[q + 1] - D[p + 1]) * k, D[p + 2] + (D[q + 2] - D[p + 2]) * k).multiplyScalar(0.01); if (w >= 1) B.Bip01.position.copy(v1); else B.Bip01.position.lerp(v1, w); }
  // turn a bone by a world-space rotation about its own joint
  function turn(bone, dq) { bone.parent.getWorldQuaternion(qc); bone.quaternion.premultiply(qc.clone().invert().multiply(dq).multiply(qc)); bone.updateWorldMatrix(false, true); }
  const aim = (bone, tip, target) => { bone.getWorldPosition(v1); tip.getWorldPosition(v2).sub(v1).normalize(); v3.copy(target).sub(v1).normalize(); turn(bone, qd.setFromUnitVectors(v2, v3)); };
  const palm = (s, out) => out.set(8.5, 0, 0).applyMatrix4(B[s + '_Hand'].matrixWorld);
  const armLen = (s) => (B[s + '_Forearm'].position.length() + B[s + '_Hand'].position.length()) * SC;
  function reach(s, T, out, snug) { const U = B[s + '_UpperArm'], F = B[s + '_Forearm'], H = B[s + '_Hand'], a = F.position.length() * SC, b = H.position.length() * SC, W = T.clone(), sg = s === 'L' ? 1 : -1;
    for (let it = 0; it < 3; it++) { const S = U.getWorldPosition(V()), d = W.clone().sub(S), D = clamp(d.length(), Math.abs(a - b) + 0.03, (a + b) * 0.995); d.normalize();
      const x = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - x * x)); const near = out || snug ? 0 : clamp(1.6 - D / (0.5 * (a + b))), pole = v4.set(sg * (out ? 1.5 : 0.45 + 0.9 * near), out ? 0 : -1, out ? -0.5 : -0.35 + 0.35 * near).applyQuaternion(root.quaternion); pole.addScaledVector(d, -pole.dot(d)).normalize();
      aim(U, F, S.clone().addScaledVector(d, x).addScaledVector(pole, h)); aim(F, H, S.clone().addScaledVector(d, D)); W.add(T).sub(palm(s, v5)); } }
  function curl(s, k) { for (let f = 1; f < 5; f++) for (const j of ['', '1', '2']) { const b = B[`${s}_Finger${f}${j}`]; if (b) b.rotateZ(k * (j ? 0.75 : 0.5)); } }
  const LK = { L: 'r', R: 'l' }, BK = { l: 'R', r: 'L' };   // the sticky's 'l' is the hand at -x: a person facing +z has the right hand there
  const list = [...new Set(Object.values(B))].filter((b) => !/Nub/.test(b.name)), BIG = new Set(['Spine', 'Spine2', 'Neck', 'Head', 'L_UpperArm', 'R_UpperArm', 'L_Forearm', 'R_Forearm', 'L_Hand', 'R_Hand', 'L_Thigh', 'R_Thigh', 'L_Calf', 'R_Calf'].map((n) => B[n]));
  // average speed (m/s) of a walkTo, learned from two calls: anything quicker than a brisk walk has to be a run, or the legs whirr
  const PACE = new Map(); function pace(key, u, t, D, du) { const m = PACE.get(key) || {}; if (m.t !== undefined && Math.abs(t - m.t) < 0.5 && Math.abs(u - m.u) > 1e-6 && !m.v) m.v = D * Math.abs((u - m.u) / (t - m.t)) / du; m.u = u; m.t = t; PACE.set(key, m); return m.v || 1; }
  let miss = 0, last = null, talkSrc = null, oneLevel = null;
  function setFace(expr, t, lvl) { let e = expr, from = null, k = 1; if (Array.isArray(expr)) { const q = seqAt(expr, t); e = q.expr; from = q.from; k = from ? sm((t - q.since) * 30 / 6) : 1; }
    const w = {}; for (const [n, m] of [[from, 1 - k], [e, k]]) if (n && m > 0) for (const [a, v] of Object.entries(FACES[n] || {})) w[a] = (w[a] || 0) + v * m;
    // blinks every 2-5 s, small eye darts, and a breath of brow movement: a still face reads as a mannequin
    const slot = Math.floor((t + seed * 1.37) / 3), at = (slot + 0.2 + 0.6 * h01(slot + seed * 7.7)) * 3 - seed * 1.37, bl = clamp(1 - Math.abs(t - at) / 0.085); if (bl > 0) for (const s of ['Left', 'Right']) w['EyeBlink' + s] = Math.max(w['EyeBlink' + s] || 0, bl);
    const gs = Math.floor(t / 1.3 + seed), gx = (h01(gs * 1.9 + seed) - 0.5) * 0.5; w[gx > 0 ? 'EyeLookOutLeft' : 'EyeLookInLeft'] = Math.abs(gx); w[gx > 0 ? 'EyeLookInRight' : 'EyeLookOutRight'] = Math.abs(gx); w.BrowInnerUp = (w.BrowInnerUp || 0) + 0.08 + 0.08 * Math.sin(t * 1.1 + seed);
    if (lvl > 0.03) { const joy = clamp(-1.6 * ((w.MouthFrownLeft || 0) + (w.MouthFrownRight || 0)) / 2);   // someone smiling keeps the corners up and shows the top teeth while they talk
      const r = h01(Math.floor(t * 9) + seed); w.JawOpen = Math.max((w.JawOpen || 0) * 0.5, lvl * (0.55 - 0.18 * joy)); if (r < 0.35) w.MouthFunnel = lvl * 0.7 * (1 - 0.7 * joy); else if (r < 0.6) for (const s of ['Left', 'Right']) w['MouthStretch' + s] = lvl * 0.5 * (1 - joy);
      for (const s of ['Left', 'Right']) { w['MouthLowerDown' + s] = Math.max(w['MouthLowerDown' + s] || 0, lvl * 0.4 * (1 - 0.5 * joy)); w['MouthUpperUp' + s] = Math.max(w['MouthUpperUp' + s] || 0, lvl * 0.22 * joy); w['MouthPress' + s] = (w['MouthPress' + s] || 0) * (1 - 0.7 * lvl); } }
    for (const f of faces) for (const [n, i] of Object.entries(f.morphTargetDictionary)) f.morphTargetInfluences[i] = n.startsWith('EyeLook') || n.startsWith('EyeBlink') ? clamp(w[n] || 0) : Math.min(1.5, (w[n] || 0) * GAIN); }
  // the whole pose from the puppet's state; runs in place()/walkTo() and again in setLight() (shots bend the body after place)
  function solve(st) { const { cam, pose, t, o, mv } = st, b = puppet.body.rotation;
    root.visible = true; root.position.copy(st.p); root.rotation.set(0, st.yaw, 0);
    const clip = o.clip || CLIPS[pose] || 'idle', base = mv ? (o.clip || (pose === 'hold' ? 'idle' : clip)) : clip; sample(base, t * 30 + seed * 97, 1);
    if (mv) { const g = mv.run ? 'run' : 'walk', c = CL.clips[g]; sample(g, mv.dist / (c.travel * SC * mv.stride) * (c.frames - 1), mv.w); }
    if (clip === 'sit') { const lift = (o.seat ?? 0.45) + 0.1 - B.Bip01.position.y * SC; B.Bip01.position.y += lift / SC; }
    root.updateMatrixWorld(true);
    const bend = (ax, az) => { const right = v4.set(-1, 0, 0).applyQuaternion(root.quaternion).negate(), q1 = Q().setFromAxisAngle(right, ax / 3), q2 = Q().setFromAxisAngle(v5.set(0, 0, 1).applyQuaternion(root.quaternion), az / 3); q1.multiply(q2); for (const n of ['Spine', 'Spine1', 'Spine2']) turn(B[n], q1); };
    if (Math.abs(b.x) + Math.abs(b.z) > 1e-3) bend(b.x, b.z);
    // hands: the sticky's targets, from its flat depth back to a real one
    const want = ['L', 'R'].filter((s) => o['h' + LK[s]] || HANDS.has(pose)), T = {};
    for (const s of want) { const l = st.hands[LK[s]], ask = o['h' + LK[s]];
      if (Array.isArray(ask) && clip !== 'sit') { T[s] = root.localToWorld(v1.set(ask[0], ask[1], Math.max(ask[2], 0.12))).clone(); continue; }   // the exact spot the shot asked for: a flat arm may stop short of it, and the prop is drawn there
      T[s] = root.localToWorld(v1.set(l.x, l.y, l.z > 0.02 ? Math.max(l.z / FZ, 0.2) : l.z / FZ)).clone(); }
    if (want.length === 2) { const m = T.L.clone().add(T.R).multiplyScalar(0.5), d = T.L.distanceTo(T.R); if (d < 0.3) for (const s of want) T[s].lerp(m, 0.42); }   // two hands on one small thing: real palms close round it
    const short = () => Math.max(0, ...want.map((s) => T[s].distanceTo(B[s + '_UpperArm'].getWorldPosition(v2)) - 0.98 * (armLen(s) + 8.5 * SC)));
    if (want.length && short() > 0.005) { const save = ['Spine', 'Spine1', 'Spine2'].map((n) => B[n].quaternion.clone()), reset = () => { ['Spine', 'Spine1', 'Spine2'].forEach((n, i) => B[n].quaternion.copy(save[i])); root.updateMatrixWorld(true); };
      // lean first, then bend the knees (legs of the crouch clip, feet kept on the ground), so the face stays in view
      const LEG = ['L_Thigh', 'L_Calf', 'L_Foot', 'R_Thigh', 'R_Calf', 'R_Foot'], leg0 = LEG.map((n) => B[n].quaternion.clone()), y0 = B.Bip01.position.y, low = () => Math.min(B.L_Foot.getWorldPosition(v1).y, B.R_Foot.getWorldPosition(v2).y), g0 = low(), c = CL.clips.crouch;
      const crouch = LEG.map((n) => { const j = bones.indexOf(B[n]), k = c.off + j * 4; return Q().set(CL.data[k], CL.data[k + 1], CL.data[k + 2], CL.data[k + 3]).normalize(); });
      const go = (m) => { reset(); const w = clamp((m - 0.4) / 0.9) * 0.75; B.Bip01.position.y = y0; LEG.forEach((n, i) => B[n].quaternion.copy(leg0[i]).slerp(crouch[i], w)); root.updateMatrixWorld(true); if (w > 0 && !mv && clip !== 'sit') { B.Bip01.position.y -= (low() - g0) / SC; root.updateMatrixWorld(true); } const A = Math.min(m, 0.4) + Math.max(0, m - 0.4) * 0.25; bend(A * Math.cos(side), -A * Math.sin(side)); };
      const tm = want.reduce((s, k) => s.add(root.worldToLocal(T[k].clone())), V()), side = clamp(Math.atan2(tm.x, Math.max(tm.z, 0.01)), -1.1, 1.1);
      let lo = 0, hi = 1.3; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; go(m); if (short() > 0.005) lo = m; else hi = m; } go(hi); }
    // head to the lens, as far as a neck goes
    { const H = B.Head, hp = H.getWorldPosition(v1).clone(), f = fwdHead.clone().applyQuaternion(H.getWorldQuaternion(Q())), kL = o.look3d ?? spec.look3d ?? 0.8, d = cam ? cam.position.clone().sub(hp) : f.clone();
      const dy = clamp(wrapA(Math.atan2(d.x, d.z) - Math.atan2(f.x, f.z)), -1.0, 1.0) * kL + puppet.head.rotation.y, dp = clamp(Math.asin(clamp(f.y, -1, 1)) - Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.9, 0.6) * kL * 0.8 + puppet.head.rotation.x;
      const yq = Q().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dy), rt = new THREE.Vector3(Math.cos(Math.atan2(f.x, f.z) + dy), 0, -Math.sin(Math.atan2(f.x, f.z) + dy)), pq = Q().setFromAxisAngle(rt, dp), rq = Q().setFromAxisAngle(f.clone().applyQuaternion(yq), -puppet.head.rotation.z * 0.8), full = rq.multiply(pq).multiply(yq);
      turn(B.Neck, Q().slerp(full, 0.4)); turn(B.Head, Q().slerp(full, 0.6)); }
    for (const s of want) { reach(s, T[s], pose === 'hips'); curl(s, o.grip ?? 0.55); }
    // o.gesture 'shh': the index finger to the lips
    if (o.gesture === 'shh') { const s = o.gestureHand || 'L', H = B.Head, f = fwdHead.clone().applyQuaternion(H.getWorldQuaternion(Q())), up = new THREE.Vector3(0, 1, 0), lips = H.getWorldPosition(V()).addScaledVector(f, SHH[0]).addScaledVector(up, SHH[1]);
      if (want.includes(s)) for (let f = 2; f < 5; f++) for (const j of ['', '1', '2']) B[`${s}_Finger${f}${j}`].rotateZ(j ? 1.0 : 0.75);
      for (const j of ['', '1', '2']) B[`${s}_Finger1${j}`].quaternion.copy(rest[`${s}_Finger1${j}`]);
      for (let i = 0; i < 3; i++) { const tip = B[s + '_Finger12'].getWorldPosition(V()), wr = B[s + '_Hand'].getWorldPosition(V()); reach(s, palm(s, V()).add(lips).sub(tip), false, true); aim(B[s + '_Hand'], B[s + '_Finger1'], B[s + '_Hand'].getWorldPosition(V()).addScaledVector(up, 1).addScaledVector(f, -0.12)); } }
    miss = o.gesture === 'shh' ? 0 : Math.max(0, ...want.map((s) => palm(s, V()).distanceTo(T[s])));   // how far a hand ends from what the shot told it to hold
    root.updateMatrixWorld(true); head.position.copy(root.worldToLocal(B.Head.localToWorld(v1.set(9, 3, 0)))); head.updateMatrixWorld(true); }
  const snap = () => { puppet.root.updateMatrixWorld(true); return Object.fromEntries(['l', 'r'].map((s) => [s, puppet.root.worldToLocal(puppet.handWorld(s, V()))])); };
  const camYaw = (cam, p, ry, k) => { const to = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); return ry + wrapA(to - ry) * k; };
  const level = (t, o) => { let v = typeof o.talk === 'number' ? o.talk : 0; if (oneLevel !== null) { v = oneLevel; oneLevel = null; } else if (talkSrc) v = talkSrc(t + 1 / 30); return v; };
  const api = Object.assign(Object.create(puppet), { root, head, body: puppet.body, is3d: true, puppet, bones: B, name,
    hand: (s) => grips[BK[s]], handWorld(s, v = V()) { root.updateMatrixWorld(true); return palm(BK[s], v); },
    setTalk(fn) { talkSrc = fn || null; }, talkLevel(x) { oneLevel = clamp(x); },
    place(cam, p, ry = 0, pose = 'idle', expr = 'neutral', t = 0, o = {}) { head.rotation.set(0, 0, 0); puppet.place(cam, p, ry, pose, 'neutral', t, { ...o, talk: 0 });
      const lying = pose === 'lie'; if (lying) throw new Error('people3d: no lying pose yet');
      last = { cam, p: p.clone(), yaw: cam ? camYaw(cam, p, ry, (o.k2cam ?? 0.8) * 0.5) : ry, pose, t, o, hands: snap(), mv: null }; solve(last); setFace(expr, t, level(t, o)); },
    walkTo(cam, a, b, u, u0, u1, ry, pose, expr, t, o = {}) { if (u <= u0 || u >= u1) return api.place(cam, u <= u0 ? a : b, u <= u0 ? (o.ry0 ?? ry) : ry, u <= u0 ? (o.pose0 || pose) : pose, expr, t, o);
      puppet.walkTo(cam, a, b, u, u0, u1, ry, pose, 'neutral', t, { ...o, talk: 0 }); const p = puppet.root.position.clone(), D = a.distanceTo(b), dist = p.distanceTo(a), go = Math.atan2(b.x - a.x, b.z - a.z), kc = (o.k2cam ?? 0.8) * 0.5;
      const w = Math.min(sm(dist / 0.25), sm((D - dist) / 0.25)), st = dist < D / 2 ? camYaw(cam, a, o.ry0 ?? ry, kc) : camYaw(cam, b, ry, kc), k = Math.min(sm(dist / 0.45), sm((D - dist) / 0.45));
      const v = pace([a.x, a.z, b.x, b.z, u0, u1].map((x) => x.toFixed(3)).join(), u, t, D, u1 - u0), run = o.run ?? v > 1.7;
      last = { cam, p, yaw: st + wrapA(go - st) * k, pose, t, o, hands: snap(), mv: { dist, w, run, stride: Math.max(1, v / (run ? 3.2 : 1.5)) } }; solve(last); setFace(expr, t, level(t, o)); },
    look(cam, max) { puppet.look(cam, max); }, face(expr, t = 0, talk = 0) { setFace(expr, t, talk); },
    setLight() { if (last) solve(last); },
    reachMiss: () => miss,
    capture() { return { q: list.map((b) => b.quaternion.toArray()), p: B.Bip01.position.toArray(), r: root.position.toArray(), y: root.rotation.y, clip: last && last.mv ? 'move' : 'stand' }; },
    // weighted mean of the poses around t: narrow always (takes the jitter off), wide next to a pose switch
    steadyPose() { const me = { k: 0, ...api.capture() }, A = [...api.samples, me].sort((a, b) => a.k - b.k); api.samples = null; if (A.length < 2) return;
      const ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])));
      let nu = 0, nl = 0;   // how close the nearest switch is: 1 = here, 0 = out of the window
      for (let i = 1; i < A.length; i++) { const at = Math.abs((A[i].k + A[i - 1].k) / 2), w = sm(1 - (at - 0.5) / (SPAN - 0.5)); let u = 0, l = 0; list.forEach((b, j) => { if (!BIG.has(b)) return; const d = ang(A[i].q[j], A[i - 1].q[j]); if (UPPER.test(b.name)) u = Math.max(u, d); else l = Math.max(l, d); }); if (u > JOLT) nu = Math.max(nu, w); if (l > JOLT && me.clip !== 'move') nl = Math.max(nl, w); }
      const kern = (sig) => { const w = A.map((s) => Math.exp(-s.k * s.k / (2 * sig * sig))), n = w.reduce((a, b) => a + b); return w.map((x) => x / n); };
      const wu = kern(1.3 + 2.1 * nu), wl = kern(0.8 + 2.6 * nl), wr = kern(1.3), mean = (f, w) => [0, 1, 2].map((i) => A.reduce((s, a, n) => s + f(a)[i] * w[n], 0));
      list.forEach((b, j) => { const w = UPPER.test(b.name) ? wu : wl, m = me.q[j], o = [0, 0, 0, 0]; A.forEach((a, n) => { const q = a.q[j], g = (q[0] * m[0] + q[1] * m[1] + q[2] * m[2] + q[3] * m[3] < 0 ? -1 : 1) * w[n]; for (let i = 0; i < 4; i++) o[i] += q[i] * g; }); b.quaternion.fromArray(o).normalize(); });
      B.Bip01.position.fromArray(mean((a) => a.p, wl)); root.position.fromArray(mean((a) => a.r, wr)); root.rotation.y = me.y + A.reduce((s, a, n) => s + wrapA(a.y - me.y) * wr[n], 0);
      root.updateMatrixWorld(true); head.position.copy(root.worldToLocal(B.Head.localToWorld(v1.set(9, 3, 0)))); head.updateMatrixWorld(true); },
  });
  return api;
}
