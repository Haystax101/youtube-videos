// Test shots for f1car.js: one second each, still n at n + 0.5 s.  TESTS below names them.
import { makeF1, makeHelmet, driverSpec } from '../f1car.js';
import * as BP from '../ballpark1938.js';
export const LIGHT = { tone: { lit: [1.32, 1.32, 1.36], shade: [0.62, 0.62, 0.78], term: 0.3, lambert: 0.3, sideK: 0.8, spec: 0.5 }, head: [1, 0.99, 1],
  env: { hemi: ['#dfeaff', '#7a7a88', 1.4], sun: ['#ffffff', 1.8], fill: 0.4, fog: ['#b9c9da', 18, 90], lamps: 0, envI: 0.4, exp: 0.95 } };
export async function build(X) { const { THREE, V, shot, hold, makeSticky } = X, G = new THREE.Group();
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#6d7686'; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${i % 2 ? '190,206,226' : '70,78,94'},.10)`; x.beginPath(); x.ellipse((i * 197) % 1024, (i * 331) % 1024, 60 + (i * 31) % 90, 14 + (i * 7) % 20, 0, 0, 7); x.fill(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(12, 12);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.35 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; G.add(gr);
  Object.assign(G.userData, { indoor: true, noClouds: true, noSky: true, sky: '#b9c9da', marks: {}, sunDir: V(-1.6, 5, 4).normalize(), light: LIGHT }); X.addSet('t', G);
  const red = await makeF1(X, {}), silver = await makeF1(X, { body: '#97a3b6', trim: '#17171f', accent: '#17171f', number: '8' }), blue = await makeF1(X, { body: '#1f55d6', trim: '#ffd23a', accent: '#10204e', number: '21' });
  const CARS = [red, silver, blue]; CARS.forEach(k => X.addProp(k)); window.CARS = CARS;
  const D = [['#d3151b', '#fff'], ['#97a3b6', '#17171f'], ['#1f55d6', '#ffd23a']].map(([a, b], i) => ({ c: X.addCast(makeSticky(THREE, driverSpec({ color: a, trim: b, seed: 531 + i }))), h: X.addProp(makeHelmet(X, a, { trim: b })) })); const spare = X.addProp(makeHelmet(X, '#d3151b')); window.DR = D;
  const at = (a, b, z = 0) => V(a + G.position.x, b, z);
  const put = (i, p, yaw, t, q = {}) => { const k = CARS[i]; k.visible = true; k.position.copy(p); k.rotation.y = yaw; k.userData.drive(t, q); k.userData.sitIn(D[i].c, t, q.expr || 'focus', { helmet: q.noHelmet ? null : D[i].h, ...q.sit }); };
  const solo = (n, cam, q = {}) => shot(n, 'in', hold(n, { fov: 34, ...cam }, [], { push: 0, type: cam.type || 'ws' }), (u, t) => put(q.car || 0, at(0, 0), 0, q.t0 !== undefined ? q.t0 + t - n : t, q), { place: 't', noFit: true, xf: 0 });
  solo(0, { tg: at(0.1, 0.55), w: 4.0, yaw: 48, elev: 14 });                         // 0.5 three-quarter front
  solo(1, { tg: at(0, 0.6), w: 5.2, yaw: 0, elev: 4 });                              // 1.5 side
  solo(2, { tg: at(-0.2, 0.6), w: 4.0, yaw: -42, elev: 16 });                        // 2.5 rear three-quarter
  solo(3, { tg: at(0, 0.4), w: 4.6, yaw: 62, elev: 52 });                            // 3.5 high
  solo(4, { tg: at(0.1, 0.5), w: 2.6, yaw: 82, elev: 6 }, { steer: 0.25 });          // 4.5 front, steering
  [40, 85, 120, 5].forEach((y, i) => solo(5 + i, { tg: at(0, 0.95), w: 1.7, yaw: y, elev: 5, type: 'cu' }, { expr: ['focus', 'grin', 'shock', 'smug'][i], steer: [0, 0.1, -0.2, 0][i] }));   // 5.5 .. 8.5 driver at four head turns
  shot(9, 'in', hold(9, { fov: 34, tg: at(0, 0.5, 0), w: 7.2, yaw: 62, elev: 20 }, [], { push: 0, type: 'ws' }), (u, t) => { put(0, at(0.9, 0, 0), 0, t); put(1, at(-0.1, 0, -2.3), 0, t); put(2, at(-0.1, 0, 2.3), 0, t); }, { place: 't', noFit: true, xf: 0 });   // 9.5 three colours
  solo(10, { tg: at(-1.4, 0.8), w: 7.5, yaw: 38, elev: 9 }, { speed: 60, dist: 40 });   // 10.5 flat out in the wet
  solo(11, { tg: at(-1.5, 0.8), w: 6.5, yaw: -58, elev: 10 }, { speed: 50, dist: 40, car: 1 });   // 11.5 chasing it
  solo(12, { tg: at(0.1, 0.9), w: 1.5, yaw: 78, elev: 32, type: 'cu' }, { expr: 'worried' });   // 12.5 down into the cockpit
  solo(13, { tg: at(1.35, 0.4), w: 2.3, yaw: 40, elev: 14 });                        // 13.5 nose and front wheel
  solo(14, { tg: at(-1.6, 0.6), w: 2.6, yaw: -50, elev: 12 });                       // 14.5 rear detail
  solo(15, { tg: at(0, 0.7), w: 3.0, yaw: 60, elev: 2 }, { sit: { hl: 'fist', hr: 'fist' }, expr: 'grin' });   // 15.5 low hero, fists up
  shot(16, 'in', hold(16, { tg: at(0, 1.2), w: 1.5, yaw: 0, elev: 0, fov: 30 }, [], { push: 0, type: 'ws' }), (u, t) => { D.forEach((d, i) => { d.c.turn = [0, 1, -1][i]; X.place(d.c, at([-0.36, 0.36, 0][i], [0.1, 0.1, -0.75][i], 0.6), 0, 'idle', 'neutral', t, { still: true, tuck: true }); d.h.visible = true; wearH(d.c, d.h); }); spare.visible = true; spare.userData.rest(); spare.position.copy(at(0.46, 0.50, 0.7)); spare.rotation.set(0.1, -0.7, 0); }, { place: 't', noFit: true, xf: 0 });   // 16.5 helmet close, turns 0, 1, -1
  shot(17, 'in', hold(17, { fov: 34, tg: at(0, 0.6), w: 4.4, yaw: 20, elev: 8 }, [], { push: 0, type: 'ws' }), (u, t) => put(0, at((t - 17.5) * 4, 0), -0.9, t, { speed: 4, dist: (t - 17) * 4, steer: 0.3, expr: 'grin' }), { place: 't', noFit: true, xf: 0 });   // 17.5 turned car, creeping, full lock
}
import { wear as wearH } from '../fit.js';
