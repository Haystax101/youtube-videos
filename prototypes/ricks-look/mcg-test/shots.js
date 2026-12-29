// one framing per second: t = index + anything
import { buildMCG } from '../mcg1981.js';
export async function build(X) {
  const { THREE, V, place, S, fx } = X, t0 = performance.now(); const G = X.addSet('mcg', await buildMCG(X)); console.error('set built', Math.round(performance.now() - t0), 'ms, people', G.userData.people);
  const au = X.addCast(X.makeSticky(THREE, { costume: { base: '#ffd21c', trim: '#1f8a3c' }, limbs: '#ffd21c', hat: 'none', hair: '#5a3218' }));
  const nz = X.addCast(X.makeSticky(THREE, { costume: { base: '#c9b27a', trim: '#5a3a22' }, hat: 'none', hair: '#2a1a14' }));
  const kp = X.addCast(X.makeSticky(THREE, { costume: { base: '#ffd21c', trim: '#1f8a3c' }, hat: 'none', hair: '#c8742a' }));
  const M = G.userData.marks;
  const sh = (p, l, fov, lvl = 0.5, mood = 'cheer', type = 'ws') => X.shot(S.length, 'day', (() => { const f = () => ({ p: V(...p), l: V(...l), fov }); return f; })(), (u, t) => { place(nz, M.batsman, 0.35, 'idle', 'neutral', t); place(au, V(0.35, 0, 11.5), Math.PI - 0.1, 'idle', 'neutral', t); place(kp, M.keeper, 0.1, 'idle', 'neutral', t); }, { place: 'mcg', noFit: true, dofType: type, pre: t => G.userData.crowd(lvl, mood) });
  sh([0.5, 0.5, 14.8], [0.1, 1.25, -4], 40);                 // 0 low, bowler's end to batsman
  sh([1.1, 0.4, -6.2], [0.1, 1.3, 11], 42);                  // 1 low, batsman's end to bowler
  sh([-7, 1.5, 4], [8, 2.6, 1], 45);                         // 2 sideways +x
  sh([7, 1.5, 6], [-8, 2.8, 4], 45, 0.7, 'boo');             // 3 sideways -x
  sh([0.55, 0.3, -1.6], [0.1, 0.55, -4], 38, 0.4, 'idle', 'cu'); // 4 stumps close
  sh([0, 30, 70], [0, 6, -20], 52);                          // 5 high wide
  sh([-24, 1.7, -14], [-62, 6, -30], 42, 0.9);               // 6 near boundary
  sh([6, 1.4, 20], [14, 9, -60], 42, 0.9);                   // 7 toward scoreboard
  sh([-0.9, 0.12, 9.5], [0.3, 0.9, -4], 40);                 // 8 grass level
  sh([14, 6, 26], [-6, 3, -20], 46, 0.6);                    // 9 crane height
  sh([-10, 1.6, 10], [40, 8, 28], 42, 0.6);                  // 10 toward C / tower
  sh([10, 1.4, -8], [-20, 5, 60], 42, 0.6);                  // 11 toward sun side
  // 12 slow push + sideways glide, for the shimmer check (compare 12.5, 12.5333, 12.5667)
  X.shot(12, 'day', u => ({ p: V(-1.6 + u * 0.8, 1.3, 14 - u * 0.6), l: V(2 + u * 0.8, 2.2, -8), fov: 42 }), (u, t) => { place(nz, M.batsman, 0.35, 'idle', 'neutral', t); place(kp, M.keeper, 0.1, 'idle', 'neutral', t); }, { place: 'mcg', noFit: true, dofType: 'ws', pre: () => G.userData.crowd(1, 'boo') });
  X.shot(13, 'day', u => ({ p: V(-1, 1.5, 6), l: V(-20, 4.5, -48), fov: 20 }), () => {}, { place: 'mcg', noFit: true, dofType: 'ws', pre: () => G.userData.crowd(1, 'boo') });   // 13 crowd close-up, booing
}
