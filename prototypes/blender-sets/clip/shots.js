// 13 s test of the baked dressing room: 1. the whole doll's house, gliding in to the hurt goalie; 2. the stitches; 3. along the
// lockers to the coach at the door; 4. the mask, then back out to the whole set.
import * as BP from '../../ricks-look/ballpark1938.js';
import * as A from '../../ricks-look/assets.js';
import { loadBakedSet } from '../bakedset.js';
export async function build(X) {
  const { THREE, V, clamp, ease, WT, TB, wp, shot, hold, makeSticky, fx } = X; await document.fonts.load('800 100px Poppins').catch(() => 0);
  const G = await loadBakedSet(THREE, './sets/dressing1959/');
  Object.assign(G.userData, { indoor: true, noClouds: true, noSky: true, baked: true, marks: {}, skipTone: [G], sunDir: V(-1.6, 5.2, 4.6).normalize(), fog: ['#1a2a55', 60, 200],
    light: { ...JSON.parse(JSON.stringify(BP.LIGHT_UMP)), head: [1, 0.97, 0.92] } }); G.userData.light.env.fog = G.userData.fog;
  X.addSet('room', G); const P = (x, y, z) => wp(G, V(x, y, z));
  X.addSet('old', BP.umpRoom(THREE, {}));
  const RED = '#c62d2f', BLUE = '#23437f', CREAM = '#f1ead8';
  const GO = X.addCast(makeSticky(THREE, { bean: true, seed: 611, hat: 'none', hair: '#2a1c16', hairStyle: 'side', costume: { base: RED, collar: CREAM, belt: BLUE, buckle: CREAM, trousers: BLUE, seed: 611 }, sleeve: RED, legC: RED, shoe: '#1c1a20' }));
  BP.uniform(THREE, GO, { text: '1', fs: 150, y: 190, color: '#ffffff', stroke: '#23437f', pin: false });
  const DOC = X.addCast(makeSticky(THREE, BP.docSpec())), CO = X.addCast(makeSticky(THREE, { ...BP.fanSpec(0), seed: 612, brows: 'thick' }));
  const MASK = X.addProp(await A.loadModel('goalie_mask_vintage', {})); MASK.traverse(m => { if (m.isMesh) { m.material = new THREE.MeshStandardMaterial({ color: '#f3e8cf', roughness: 0.8, side: THREE.DoubleSide }); m.castShadow = true; } });
  // three black stitches on the goalie's cheek
  const st = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: '#7a1f22' }); { const a = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.007), ink); st.add(a); for (let i = -2; i <= 2; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.032), ink); b.position.x = i * 0.021; st.add(b); } }
  st.position.set(0.135, -0.03, 0.075); st.rotation.z = 0.5; st.traverse(o => { o.userData.noInk = true; o.userData.noCheck = true; }); GO.head.add(st);
  const THREAD = X.addProp(new THREE.Group()); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 1, 5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#1c1a20' })); m.userData.noInk = m.userData.noCheck = true; THREAD.add(m); }
  const REDS = []; G.traverse(o => { if (o.isMesh && o.parent && /redl/.test(o.name + o.parent.name)) REDS.push([o.material, o.material.color.clone()]); });
  G.userData.update = (t) => REDS.forEach(([m, c]) => m.color.copy(c).multiplyScalar(0.62 + 0.38 * Math.sin(t * 5)));   // the period lamp pulses
  const E = (e) => (Array.isArray(e) ? e : [[-99, e]]), pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o), S_ = (o = {}) => ({ place: 'room', noFit: true, ...o });
  const face = (c, y = 0, x = 0) => { c.head.rotation.y = y; c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
  const T = { puck: WT(0, 'puck'), b1: TB(1), st: WT(1, 'stitches'), b2: TB(2), spare: WT(2, 'spare'), b3: TB(3), coach: WT(3, 'coach'), he: WT(3, 'He'), mask: WT(3, 'mask'), or: WT(3, 'or') };
  const SEAT = P(-1.2, 0, -0.5), DP = P(-0.5, 0, -0.5);
  const goalieSat = (t, ex) => pl(GO, SEAT, 0.12, 'sit', ex, t, { seat: 0.86, edge: 0.2, still: true });
  shot(0, 'in', hold(0, { tg: P(0, 2.95, -1), w: 5.0, yaw: 0, elev: 2, fov: 34 }, [{ T: T.puck - 1.15, f: 42, w: 2.0, tg: P(-0.85, 1.3, -0.6), yaw: 9, elev: 4 }], { push: 0.001, type: 'ws' }),
    (u, t) => { goalieSat(t, 'pain'); pl(DOC, DP, -0.55, 'hold', 'worried', t, { calm: true }); pl(CO, P(0.95, 0, -2.2), -0.3, 'hips', 'angry', t, { calm: true }); }, S_({ focusOn: GO, dofSeq: [[0, 'ws'], [T.puck - 0.3, 'fs']] }));
  shot(T.b1 - 0.05, 'in', hold(T.b1, { tg: P(-1.0, 1.72, -0.5), w: 1.5, yaw: 16, elev: 3, fov: 38 }, [{ T: T.st - 0.03, f: 9, w: 1.15, tg: P(-1.06, 1.78, -0.45) }], { push: 0.002, type: 'ms' }),
    (u, t) => { goalieSat(t, [[0, 'pain'], [T.st + 0.35, 'bored']]); const a = t * 5.5; pl(DOC, DP, -0.5, 'idle', 'focus', t, { still: true, hr: [-0.42 + 0.04 * Math.sin(a), 1.46 + 0.08 * Math.cos(a), 0.34], hl: [-0.36, 1.35, 0.25] });
      GO.root.updateMatrixWorld(true); const h = DOC.handWorld('r', V(0, 0, 0)), s = st.getWorldPosition(V(0, 0, 0)), d = h.clone().sub(s); THREAD.visible = true; THREAD.position.copy(s); THREAD.scale.set(1, d.length(), 1); THREAD.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }, S_({ focusOn: GO, dofType: 'ms' }));
  shot(T.b2 - 0.05, 'in', hold(T.b2, { tg: P(-1.45, 1.5, -2.6), w: 2.3, yaw: 6, elev: 4, fov: 36 }, [{ T: T.b2 + 0.25, f: 40, w: 2.25, tg: P(0.55, 1.4, -2.3), yaw: -4 }], { push: 0.001, type: 'fs' }),
    (u, t) => { X.walkTo(CO, P(0.82, 0, -3.5), P(0.62, 0, -1.9), clamp((t - T.b2) / 1.9), 0, 1, 0, 'shrug', E([[0, 'worried']]), t); }, S_({ focusOn: CO, dofType: 'fs' }));
  shot(T.b3 - 0.05, 'in', hold(T.b3, { tg: P(0.47, 1.42, -1.25), w: 2.4, yaw: -7, elev: 4, fov: 36 }, [{ T: T.mask - 0.75, f: 12, w: 1.35, tg: P(0.09, 1.62, -1.15) }, { T: T.or - 0.02, f: 34, w: 5.0, tg: P(0, 2.75, -1), yaw: 0, elev: 2 }], { push: 0.001, type: 'fs' }),
    (u, t) => { const k = ease(T.he, T.he + 0.4, t), g = P(-0.08, 0, -1.2);
      pl(GO, g, 0.25, 'idle', [[0, 'sceptical'], [T.he, 'smug'], [T.mask, 'grin']], t, { still: true, hr: [0.3 + 0.16 * k, 0.8 + 0.82 * k, 0.12 + 0.22 * k] });
      pl(CO, P(1.06, 0, -1.25), -0.4, t < T.or ? 'hips' : 'shrug', [[0, 'angry'], [T.mask + 0.1, 'shock']], t, { calm: true });
      const h = GO.handWorld('r', V(0, 0, 0)); MASK.visible = true; MASK.scale.setScalar(1.35); MASK.position.copy(h).add(V(0.06, -0.12, 0.08)); MASK.rotation.set(0, 0.25 - 0.6 * (1 - k), 0); }, S_({ focusOn: GO, dofSeq: [[0, 'fs'], [T.mask - 0.2, 'ms'], [T.or + 0.5, 'ws']] }));
  fx(T.mask + 0.05, 'sparkle', () => MASK.position.clone().add(V(0.1, 0.3, 0.12)), 0.3);
  if (location.hash === '#compare') {   // t < 1: the current room, t >= 1: the new one; same man, same framing
    X.S.length = 0; const say = (pl_, z) => (u, t) => pl(DOC, wp(X.SETS[pl_], V(0.05, 0, z)), 0, 'idle', 'happy', 1, { still: true });
    const O = X.SETS.old; for (const [i, w, h] of [[0, 5.0, 2.95], [1, 2.9, 1.5]]) { shot(i * 2, 'in', hold(i * 2, { tg: wp(O, V(0, h, -1)), w, yaw: 0, elev: 2, fov: 34 }, [], { push: 0, type: 'ws' }), say('old', i ? 0.4 : 0.4), { place: 'old', noFit: true, focusOn: DOC, dofType: 'ws' });
      shot(i * 2 + 1, 'in', hold(i * 2 + 1, { tg: P(0, h, -1), w, yaw: 0, elev: 2, fov: 34 }, [], { push: 0, type: 'ws' }), say('room', -0.9), S_({ focusOn: DOC, dofType: 'ws' })); } }
}
