// O Ninho, Stephen's walk through it on the evening of Dec 25: the twin stairs in the foyer get real sides that reach the steps under them and an open well above, and a small sign shows the way down to the walkways. Loads before ninho3.js, which calls it.
const N5 = {
  // the side of a twin stair, one step at a time: the wall's green cloth down to the marble steps, dark panels and a gold rail like the walls beside it, a wooden string under the treads. y: the top of this step
  flank(bx, x, s, z, y, L, H0, GR) {
    const P = HQP, G = P.gold, lo = Mesh.low, g = Math.min(H0(Math.floor(z * 2) / 2 + .25), H0(z + L / 2)), l = L + .004, h = Math.min(1.24, y - g - .24);
    bx(x - s * .01, (g - .35 + y - .02) / 2, z, .06, y - .02 - g + .35, l, GR, MAT.cloth);
    if (h > .08) { bx(x + s * .030, g - .15 + (h + .15) / 2, z, .05, h + .15, l, P.wood, MAT.gloss); if (h > 1.2) bx(x + s * .045, g + 1.26, z, .10, .09, l, G, MAT.metal); }
    bx(x + s * .032, y - .15, z, .055, .22, l, P.dwood.map(v => v * .5), MAT.wood); if (!lo) bx(x + s * .036, y - .035, z, .07, .03, l, G, MAT.metal);
  },
  // the well over each stair: the edge of the floor and the ledge along the walls, closed with wood and gold
  well(W, bx) {
    const P = HQP, G = P.gold, U = N3.U, y = U - .15, h = .42;
    for (const [w, r, s] of [[-42, -40, 1], [-22, -24, -1]]) {
      bx(w + s * .07, y, -27, .14, h, 6, P.dwood, MAT.gloss); bx(w + s * .075, y + h / 2 + .012, -27, .17, .03, 6, G, MAT.metal);
      bx((w + r) / 2, y, -29.93, 2, h, .14, P.dwood, MAT.gloss); bx((w + r) / 2, y + h / 2 + .012, -29.925, 2, .03, .17, G, MAT.metal);
      bx(r + s * .03, U - .13, -27, .07, .28, 6, P.wood, MAT.gloss); bx((w + r) / 2, U - .13, -23.98, 2, .25, .05, P.wood, MAT.gloss);
    }
  },
  more(W, at, { put, bx }) {
    const lo = !!Mesh.low, F = N3.F, U = N3.U, R = seeded(5150), P = HQP, G = P.gold;
    // the picture that hung in the dead end, on the wall that closes it
    put(q => r2Frame(q, R2P.mac, 1.25, .95, .12), -39.93, W.H0(-32, -22.5) + 2.45, -22.5, FACE.e);
    // a palm in the corner between the screens and the money
    put(q => { q.lathe(0, 0, 0, [[.24, 0], [.33, .10], [.37, .48], [.40, .52], [.30, .54], [0, .46]], lo ? 8 : 14, P.st, MAT.conc); pot(q, 0, .34, 0, 2.3, R); }, -25.5, F, -59.45, 0);
    // upstairs in the corner house: the way down to the walkways, a small sign in the arch with the broken rail
    { const x = -16.2, y = U + 3.62, z = NST.B - .27; bx(x, y, z, 1.86, .42, .06, P.dwood, MAT.gloss, .01); for (const e of [-1, 1]) bx(x, y + e * .22, z - .01, 1.92, .03, .09, G, MAT.metal); signBoard(at(x, z), 'ar9', x, y, z - .045, 0, 1.74, .322, .30, false); }
  },
};
