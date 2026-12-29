// The 1904 "Comet" touring car (car1904.py): body, four wheels that spin and a bonnet lid that opens. Nose +x, y 0 = road, centred at the origin, 3.6 m long.
//   const car = await loadCar1904(THREE, loadBakedSet);  scene.add(car);
//   car.userData.roll(distance_m)          total distance travelled toward +x since the start (absolute, so it is safe to scrub)
//   car.userData.open(0..1)                bonnet lid, 0 shut .. 1 up (hinge at the dashboard)
//   car.userData.shake(t, k)               engine shiver: small bounce of the body on its springs, wheels stay on the road (k 1 = driving, 3 = about to blow)
//   car.userData.seats                     hip points [x, y, z] in car space: driver (near side, behind the wheel), front, backL (near side), backR (far side)
//   car.userData.rider                     add seated characters to this Group (car space) so that they bounce with the body
const SIT = (x, y, z, fl) => ({ at: [x, fl, z], o: { seat: y - fl } });      // sticky's 'sit' pose: the root stands on the car's floor, o.seat = cushion height over it
export async function loadCar1904(THREE, loadBakedSet, o = {}) {
  const [body, wheel, lid] = await Promise.all(['car1904', 'car1904wheel', 'car1904bonnet'].map((n) => loadBakedSet(THREE, `./sets/${n}/`, o)));
  const car = new THREE.Group(), sprung = new THREE.Group(), rider = new THREE.Group(), bonnet = new THREE.Group(), R = 0.42, wheels = []; car.name = 'car1904';
  sprung.add(body, rider, bonnet); bonnet.add(lid); bonnet.position.set(0.62, 1.155, 0); car.add(sprung);
  for (const [x, z] of [[1.17, 0.74], [-1.13, 0.74], [1.17, -0.74], [-1.13, -0.74]]) {      // front near, back near, front far, back far
    const w = new THREE.Group(), m = wheel.clone(); if (z < 0) m.rotation.y = Math.PI; w.add(m); w.position.set(x, R, z); w.userData.phase = wheels.length * 0.37; w.rotation.z = -w.userData.phase; car.add(w); wheels.push(w); }
  // soft contact shadow, so that the car sits on the road in every light
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d'); c.filter = 'blur(11px)'; c.fillStyle = '#000'; c.fillRect(26, 28, 204, 72);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: '#1c1020', transparent: true, opacity: o.shadow ?? 0.5, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.012; sh.renderOrder = 1; Object.assign(sh.userData, { noCheck: true, noDepth: true, noInk: true }); sh.name = 'car_shadow'; car.add(sh);
  Object.assign(car.userData, { wheels, bonnet, rider, sprung, shadow: sh, body, R,
    seats: { driver: [0.0, 0.985, 0.28], front: [0.0, 0.985, -0.28], backL: [-1.12, 1.085, 0.29], backR: [-1.12, 1.085, -0.29] },
    // place a sitter: const q = car.localToWorld(V(...sit.at)); c.place(cam, q, ry, 'sit', expr, t, { ...sit.o, hl, hr });  the feet stay on the car's floor (ry 0 faces three +z, PI/2 faces the nose; under ry 1.2 add tuck: true, sticky's own switch that hides the legs, or the knees come through the car's side)
    sit: { driver: SIT(0.0, 0.985, 0.28, 0.65), front: SIT(0.0, 0.985, -0.28, 0.65), backL: SIT(-1.12, 1.085, 0.29, 0.64), backR: SIT(-1.12, 1.085, -0.29, 0.64) },
    floor: { front: 0.65, back: 0.64 }, steer: [0.36, 1.31, 0.28], steam: [1.5, 1.25, 0], horn: [0.36, 1.12, 0.615], exhaust: [-1.62, 0.34, 0.3], door: [-0.62, 1.17, 0.68],
    roll: (d) => { for (const w of wheels) w.rotation.z = -d / R - w.userData.phase; },
    open: (k) => { bonnet.rotation.z = 1.05 * k; },
    shake: (t, k = 1) => { sprung.position.y = k * (0.010 * Math.sin(t * 23) + 0.007 * Math.sin(t * 37 + 1)); sprung.rotation.z = k * 0.006 * Math.sin(t * 17); sprung.rotation.x = k * 0.005 * Math.sin(t * 29 + 2); } });
  return car; }
