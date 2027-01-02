// Dead little corners between furniture and walls, wide enough to run into and too tight to turn in: the player rolls past their mouth. [x, floor, z, how close he gets]
// Found by test/hold.js (the stick held from every square of the map in 16 directions), sized by test/nooks.js. Only for the player on foot: nobody else is held there and no zombie plans a way through.
const NOOK = { L: [[-20.7,8.4,-9.56,0.4],[-35.29,5,-1.09,1],[-5.05,8.4,-8.27,1.15],[-45.36,5,-33.82,0.85],[-25.3,1.5,-1.7,1],[-36.7,0,33.7,0.7],[-56.7,0,-23.3,0.6],[31.5,1.5,-21.7,0.7],[19.3,5,25.7,0.85],[-45.7,8.4,-59.7,0.6],[-18.3,8.4,-59.7,0.6],[-28.3,5,-1.7,0.4],[-28.2,5,35.3,0.4],[-56.7,0,-29.7,0.7],[28.31,1.5,-21.95,0.5],[-5.4,5,-42.4,0.6],[-8.3,5,-39.58,0.5],[-43.52,5,-31.3,0.4],[-15.7,5,-26.69,0.4],[-41.87,3.5,-18.61,0.4],[-20.7,5,-12.63,0.4],[27.7,1.5,12.55,0.4],[-5.26,1.5,19.7,0.4],[-41.7,1.5,38.31,0.4],[-12.41,5,-42.55,0.4],[-34.7,5,11.6,0.6],[-34.1,5,11.6,0.7],[-33.4,5,11.6,0.6],[-32.9,5,11.67,0.6],[-32.9,8.4,-59.45,0.85],[-33.5,8.4,-59.7,0.6],[-34.3,5,-1.2,0.6],[-33.8,5,-1.2,0.6],[-33.3,5,-1.2,0.6],[-32.8,5,-1.2,0.6],[24.45,1.5,-21.8,0.6],[24.95,1.5,-21.85,0.55]] };
{
  const p0 = World.push;
  World.push = function (p, r, y, rail) {
    if (rail === G.P && y !== undefined) for (const n of NOOK.L) { const a = p.x - n[0], b = p.z - n[2]; if (a > n[3] || a < -n[3] || b > n[3] || b < -n[3] || Math.abs(y - n[1]) > .5) continue; const d = Math.hypot(a, b); if (d >= n[3]) continue; const k = Math.min(n[3] - d, .14) / (d || 1); if (!d) { p.x += .02; continue; } p.x += a * k; p.z += b * k; }
    return p0.apply(this, arguments);
  };
}
// The west wall of the Great Hall, where the cellar lies behind it: bullets and eyes stop there too, upstairs and over the way down
HQL.push(['x', OWL.x, OWL.a - .2, OWL.e + .8, OWL.up, N3.C1], ['x', OWL.x, -42.2, -37.8, 8.2, N3.C1]);
