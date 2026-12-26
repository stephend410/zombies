// O Ninho, Stephen's walk through it on the evening of Dec 25: the front hall has two plain walls where the twin stairs were (you go up by the broad stairs in the big hall), and a small sign shows the way down to the walkways. Loads before ninho3.js, which calls it.
const N5 = {
  // the two plain walls down the sides of the front hall, where the stairs were: green cloth, and the wood under it ends in one straight level line from the doors to the hall (he drew it), whatever the steps do below. T: that line
  T: 5.70,
  plain(W, { put, bx }) {
    const P = HQP, G = P.gold, g8 = N3.U - .24, GR = [.022, .105, .076], WD = P.wood, T = N5.T, z0 = -30, z1 = -21, zc = -25.5, l = 9, n = 6, w = l / n;
    for (const [X, s, pic] of [[-40, 1, R2P.mac], [-24, -1, R2P.bay]]) {
      bx(X - s * .13, (3.2 + g8) / 2, zc, .30, g8 - 3.2, l, GR, MAT.cloth); bx(X + s * .035, (3.2 + T) / 2, zc, .05, T - 3.2, l, WD, MAT.plain); bx(X + s * .05, T + .045, zc, .10, .09, l, G, MAT.metal); bx(X + s * .05, g8 - .14, zc, .13, .28, l, P.crm.map(v => v * .8), MAT.conc);
      for (let k = 0; k < n; k++) { const z = z1 - (k + .5) * w, d = W.H0(-32, z - w / 2) + .16, h = T - .13 - d; bx(X + s * .068, d + h / 2, z, .03, h, w - .30, WD.map(v => v * 1.45), MAT.plain, .008); }
      bx(X + s * .06, (4.6 + g8 - .28) / 2, z0 + .07, .16, g8 - .28 - 4.6, .14, WD, MAT.plain); // a post in the corner, where the higher panels of the back wall begin
      put(q => r2Frame(q, pic, 1.25, .95, .12), X + s * .07, T + 1.18, zc, s > 0 ? FACE.e : FACE.w);
    }
  },
  more(W, at, { put, bx }) {
    const lo = !!Mesh.low, F = N3.F, U = N3.U, R = seeded(5150), P = HQP, G = P.gold;
    // a palm in the corner between the screens and the money
    put(q => { q.lathe(0, 0, 0, [[.24, 0], [.33, .10], [.37, .48], [.40, .52], [.30, .54], [0, .46]], lo ? 8 : 14, P.st, MAT.conc); pot(q, 0, .34, 0, 2.3, R); }, -25.5, F, -59.45, 0);
    // upstairs in the corner house: the way down to the walkways, a small sign in the arch with the broken rail
    { const x = -16.2, y = U + 3.62, z = NST.B - .27; bx(x, y, z, 1.86, .42, .06, P.dwood, MAT.gloss, .01); for (const e of [-1, 1]) bx(x, y + e * .22, z - .01, 1.92, .03, .09, G, MAT.metal); signBoard(at(x, z), 'ar9', x, y, z - .045, 0, 1.74, .322, .30, false); }
  },
};
// a game saved while the Reaper stood where a wall is now: he waits beside it instead
{ const q = typeof Save !== 'undefined' && Save.L.find(q => q.k === 'egg'); if (q) { const s0 = q.set; q.set = v => { const r = v && v.r; if (Array.isArray(r) && r[2] > -30.4 && r[2] < -20.6 && r[1] < N3.U - .3) { if (r[0] < -39.4 && r[0] > -42.4) r[0] = -39.2; else if (r[0] > -24.6 && r[0] < -20.6) r[0] = -24.8; } return s0(v); }; } }
