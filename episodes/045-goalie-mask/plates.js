// live digit plates on both faces of the rink's hanging scoreboard (rink1959.py: SBX, SBY, SBZ, SBD, SBS)
const X = 1.28 * 0.85, Y = 7.7 - 0.14 * 0.85, D = 0.515, w = 0.78, h = 0.86;
export const PLATES = [{ side: 'home', at: [-X, Y, 9 + D], ry: 0, w, h }, { side: 'visitor', at: [X, Y, 9 + D], ry: 0, w, h }, { side: 'home', at: [X, Y, 9 - D], ry: Math.PI, w, h }, { side: 'visitor', at: [-X, Y, 9 - D], ry: Math.PI, w, h }];
