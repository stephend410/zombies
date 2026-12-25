// O Ninho's four stairs have sides for the dead too: they planned their way straight through the banisters and walked through them, legs in the steps. Now they go to the foot or the top like everybody else. Players had this already (rails 'N')
{
  const W = World, F = 5; let R = [], B = new Uint16Array(0);
  const cross = (ax, az, bx, bz, y) => { for (const q of R) { const a = ax - q[0], b = bx - q[0]; if (a * b >= 0) continue; const z = az + (bz - az) * a / (a - b); if (z > q[1] - .05 && z < q[3] + .15 && (y === undefined || y > F - .3)) return true; } return false; };
  const i0 = W.init; W.init = function () { i0.apply(this, arguments); R = this.rails.filter(q => q[4] === 'N'); const N = this.N; B = new Uint16Array(N * 2); for (let k = 0; k < N; k++) { const x = k % GX + OX + .5, z = (k / GX | 0) + OZ + .5; if (x < -48 || x > -3 || z > -6) continue; for (let n = 0; n < 8; n++) { const m = this.ci(x + N8[n * 2], z + N8[n * 2 + 1]); if (m < 0) continue; if (cross(x, z, x + N8[n * 2], z + N8[n * 2 + 1])) { B[k] |= 1 << n; B[k + N] |= 1 << n; } if (wall(k, m)) B[k + N] |= 1 << n + 8; if (wall(m, k)) B[k] |= 1 << n + 8; } } };
  const wall = (up, lo) => W.deck[up] && W.dh[up] - W.gh[lo] > .75 && W.cl[lo] > W.gh[lo] + 1 && W.cl[lo] < W.dh[up] + 1;
  // asked by World.step and World.flow for every step from square a to square b
  // B: a banister between them. And nobody drops off the upper floor where there is a wall above the opening below (the way out to the Rooftop Party): they stood upstairs against that wall for good
  W.side = (a, b, n) => (B[a] >> n & 1) === 1 || a >= W.N !== b >= W.N && (B[a] >> n + 8 & 1) === 1;
  const c0 = W.clearLine; W.clearLine = function (ax, az, bx, bz, ay, by) { return !(ax < -21 && az < -23 && cross(ax, az, bx, bz, ay)) && c0.call(this, ax, az, bx, bz, ay, by); };
  // and pushed by the crowd they stay on their side of it
  const p0 = W.push; W.push = function (p, r, y, rail) { p0.call(this, p, r, y, rail); if (rail || y === undefined || p.x > -21 || p.z > -23) return; for (const q of R) { const d = p.x - q[0]; if (d > .28 || d < -.28 || p.z < q[1] || p.z > q[3]) continue; const h = W.bhB(p.z); if (h - F < .3 || y > h + .6) continue; p.x = q[0] + (d < 0 ? -.28 : .28); } };
}
