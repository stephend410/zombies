// The Mystery Presents always lie under a decorated tree, and every game they start under the one straight to your left as you walk in.
// A full tree at each place they can go, with lights and balls that hang on its boughs, a star, a few presents that are not for you. You walk round its trunk.
const BoxTree = {
  // for each place: height of the tree, how wide it is below, how far behind the presents its trunk stands
  SIZE: [[3.7, 1.32, 1.12], [2.55, .84, .84], [3.1, 1.06, 1.0], [3.1, 1.06, 1.0], [2.9, 1.0, .95], [3.1, 1.06, 1.0], [3.1, 1.06, 1.0]],
  L: SPOTS.filter(s => s.k === 'crate'), TW: [],
};
{
  const B = BoxTree; Object.assign(B.L[0], { x: -7.45, z: 25.75, f: 'e' }); Object.assign(B.L[1], { z: 24.95 }); // the first: in the corner left of the front door. The second: clear of the library's window
  B.L.forEach((s, i) => { const q = B.SIZE[i] || B.SIZE[2]; s.back = q[2]; const [x, z] = crateTree(s); OBST.push({ n: 'boxtree', t: 'c', x, z, r: .30, h: 2.2 }); });
  const s0 = G.setup; G.setup = function (...a) { s0.apply(this, a); const c = this.crates && this.crates[0]; if (c) { c.i = 0; c.s = this.boxSpots[0]; } };
  const COL = [[.48, .03, .03], [.58, .40, .10], [.50, .52, .56], [.06, .26, .12], [.10, .16, .42]];
  const ball = (m, p, r, k, c) => { const S = Mesh.low ? 5 : 8, L = k === 0 ? [[0, -1], [.70, -.71], [1, 0], [.70, .71], [0, 1]] : k === 1 ? [[0, -1.5], [.35, -.9], [.95, -.1], [.8, .45], [.3, .85], [0, .95]] : [[0, -1], [.7, -.7], [1, -.18], [1, .18], [.7, .7], [0, 1]]; m.lathe(...p, L.map(q => [q[0] * r, q[1] * r]), S, c, MAT.gloss); };
  B.make = (i, out) => {
    const [H, r, bk] = B.SIZE[i] || B.SIZE[2], low = Mesh.low, q = new Mesh(), g = seeded(180 + i), tips = [], y0 = H * .20, big = i === 0; firTree(q, 0, 0, { y0, y1: H - .16, r, tiers: big ? 12 : 9, n: big ? 11 : 9, tw: low ? 3 : big ? 6 : 5, lw: 2.3, stem: y0 - .05, snow: out ? 1 : 0, tips }, g);
    // full from inside: ragged skirts of green under the boughs, so nobody looks through it
    { const K = low ? 5 : 9, S = low ? 10 : 20, h0 = H - .16 - y0, rad = t => r * Math.pow(1 - t, .86) + .05; for (let k = 0; k < K; k++) { const t = k / K, a0 = k * 1.7, yb = y0 + t * h0 + rad(t) * .02, yt = y0 + Math.min(1, t + 1.5 / K) * h0, V = []; for (let j = 0; j <= S; j++) { const a = a0 + j / S * TAU, e = j % 2 ? .62 : .80, w = rad(t) * (e + hash2(j % S, k, i + 3) * .12), sh = .75 + hash2(j % S, k, 9) * .5; V.push([[Math.cos(a) * w, yb - (j % 2 ? 0 : .06), Math.sin(a) * w], [Math.cos(a) * rad(t) * .12, yt, Math.sin(a) * rad(t) * .12], sh]); } for (let j = 0; j < S; j++) { const [a, b, sh] = V[j], [c, d] = V[j + 1], sn = out ? .16 : 0; q.quad(a, b, d, c, [.030 * sh + sn * .5, .100 * sh + sn * .55, .045 * sh + sn * .7], MAT.cloth); } } }
    // what it stands in: a cross of planks outside with the snow drifted up round it, a red cloth indoors
    if (out) { if (!low) for (const a of [0, 1]) q.add(new Mesh().box(0, .06, 0, r * .95, .11, .11, [.26, .15, .08], MAT.wood, .012), M.trs(M.id(), 0, a * .02, 0, a * Math.PI / 2 + .3, 0, 0)); q.lathe(0, 0, 0, [[r * .62, -.05], [r * .42, .05], [r * .20, .13], [.05, .15]], low ? 8 : 16, [.52, .60, .73], 0); }
    else { q.lathe(0, 0, 0, [[r * .92, .004], [r * .90, .022], [r * .5, .045], [.12, .13], [.10, .02]], low ? 10 : 22, K.cloth, MAT.cloth, 'y', 0, true, k => k < 1 ? [.62, .58, .50] : [.34, .035, .035]); }
    // lights along the boughs, a ball under every third tip
    const n = tips.length; tips.forEach(([tp, md, a, t], k) => { if (t > .97) return; if (k % 2 === 0 && !(low && k % 4)) { const p = [md[0], md[1] + .035, md[2]]; bead(q, p, low ? .034 : .024, BULB[k % 5], .95); if (!low && k % 6 === 0) (B.TW[i] ||= []).push([...p, BULB[k % 5], k]); } if (k % 3 === 1 && !(low && k % 6 > 2)) { const R = (.062 - t * .026) * (big ? 1.12 : 1), p = [tp[0], tp[1] - R - .025, tp[2]]; ball(q, p, R, k % 9 / 3 | 0, COL[(k * 5 + (k >> 2)) % 5]); if (!low) q.rod([p[0], p[1] + R, p[2]], tp, .0025, K.gold, MAT.metal, 3); } }); void n;
    // a gold ribbon wound round it
    if (!low) { let o = null; const S = big ? 84 : 60, rad = t => r * Math.pow(1 - t, .86) + .05, h0 = H - .16 - y0; for (let k = 0; k <= S; k++) { const u = k / S, t = .06 + u * .82, a = -u * TAU * 3.6 + i, w = rad(t) * .90, p = [Math.cos(a) * w, y0 + t * h0 + rad(t) * .06 - .05 * Math.abs(Math.sin(u * 60)), Math.sin(a) * w]; if (o) q.rod(o, p, .012, k % 2 ? [.60, .42, .12] : [.42, .28, .08], MAT.metal, 3); o = p; } }
    makeStar(q, 0, H - .02, 0, big ? .20 : .14);
    for (const [a, d, w, h, l, p] of [[2.3, .62, .30, .22, .24, 0], [-2.2, .66, .26, .30, .24, 3], [2.95, .72, .34, .16, .26, 5]]) q.add(giftMesh(w, h, l, (p + i) % 8), M.trs(M.id(), Math.sin(a) * r * d, .03, Math.cos(a) * r * d, a, 0, 0)); void bk; return q;
  };
  const b0 = buildTree; buildTree = function (W, at, R) { const once = at.tree; b0(W, at, R); if (once) return; if (!Mesh.low) B.TW = []; B.L.forEach((s, i) => { const [x, z] = crateTree(s), y = W.H(x, z, 0), out = !W.roof[W.ci(x, z)], m = M.trs(M.id(), x, y, z, FACE[s.f] + Math.PI, 0, 0); at(x, z, y).add(B.make(i, out), m); B.TW[i] = (B.TW[i] || []).map(q => q.length > 5 ? q : [...M.pt(m, q[0], q[1], q[2]), q[3], q[4], 1]); }); };
  // the lights breathe a little
  const x0 = View.boxScene; View.boxScene = function (dt, t, T, inG) { x0.call(this, dt, t, T, inG); const e = this.cam.eye; if (!inG) return; B.L.forEach((s, i) => { const d = hypot(s.x - e[0], s.z - e[2]); if (d > 24 || Math.abs(s.y0 ?? (s.y0 = World.H(s.x, s.z, 0)) - e[1]) > 6 || !G.pow && World.roof[World.ci(s.x, s.z)]) return; for (const [x, y, z, C, k] of B.TW[i] || []) { const a = .5 + .5 * Math.sin(t * (1.1 + k % 4 * .3) + k); this.R.part(x, y, z, .10, C[0], C[1], C[2], .10 + .22 * a, 0, 0, 0, 0); } }); };
}
