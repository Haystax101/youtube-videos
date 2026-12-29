// The two big corner screens (rugby_stadium.py: SCW, SCH, SCZ, SCD). Blank dark plates in the bake: put a live PlaneGeometry(w, h) at `at`
// (page coordinates, already 2 cm in front of the plate), rotation.y = ry, aspect 16:9. 'right' is the one the shots use: a camera with
// yaw -45, elev -6..4, width 12-13 aimed at `at` sees it square on.
const k = Math.SQRT1_2 * (11.81 + 3.4 - 0.19);
export const PLATES = [
  { side: 'right', at: [22 + k, 12.6, -11 - k], ry: -Math.PI / 4, w: 10, h: 5.625 },
  { side: 'left', at: [-36 - k, 12.6, -11 - k], ry: Math.PI / 4, w: 10, h: 5.625 },
];
