// The cabin's doors: heavy plank leaves with iron straps that swing open and stay against the wall, and the boards over them that say where they go and what they cost.
// a door from a distance (more than 6 m): the same boards, straps and braces without rounded edges and nail heads
let DLOW = 0; class DoorLow extends Mesh { box(x, y, z, w, h, d, c, m, b, g) { return super.box(x, y, z, w, h, d, c, m, 0, g); } ball(x, y, z, r, c, m, n, g, s) { return r < .025 ? this : super.ball(x, y, z, r, c, m, Math.min(n || 5, 5), g, s); } cyl(x, y, z, r, h, c, m, a, n) { return super.cyl(x, y, z, r, h, c, m, a, 5); } rod(a, b, r, c, m) { return super.rod(a, b, r, c, m, 3); } }
const DLM = () => DLOW ? new DoorLow() : new Mesh();
const CabDoors = {
  // one row for each of DOORS. s: the side a door swings to (1: +z or +x), a: how far it opens, in degrees, wr: 1 a wreath on it
  SET: [[-1, 100, 1], [-1, 172], [-1, 172], [1, 172], [1, 172], [1, 172], [-1, 172, 1], [1, 100], [-1, 86], [1, 100, 1], [-1, 100], [-1, 172], [-1, 100], [-1, 172, 1], [1, 172, 1], [-1, 172, 1], [-1, 172], [1, 172]],
  // a wooden farm gate: two stiles, five bars, a brace, snow along the top. Hung at x 0, the same from both sides
  farm(L, H, h0) {
    const m = DLM(), c = [.30, .205, .125], I = K.iron, h = (a, b) => hash2(a, b + h0 * 13, 203), b = (x, y, w, t, d, col, dir) => { const f = m.nv; m.box(x, y, 0, w, t, d, col, MAT.wood, .012); grain(m, f, dir, h(x * 9 | 0, y * 9 | 0)); };
    b(.07, H / 2 + .03, .13, H + .06, .11, vary(c, .3), 'up'); b(L - .06, H / 2 - .04, .11, H - .08, .10, vary(c, .6), 'up'); for (let i = 0; i < 5; i++) b(L / 2, .16 + i * (H - .30) / 4, L - .12, .13, .045, vary(c, h(i, 1), .4), 'x'); b(L / 2, H / 2, .10, H - .24, .055, vary(c, .5), 'up');
    for (const s of [-1, 1]) { const f = m.nv, a = Math.atan2(H - .34, L - .24); m.add(DLM().box(0, 0, 0, hypot(L - .24, H - .34), .11, .03, vary(c, .7).map(v => v * .9), MAT.wood, .008), M.trs(M.id(), L / 2, H / 2, s * .037, 0, 0, a)); grain(m, f, 'x', .3); for (const y of [.16, .16 + (H - .30) * .75]) { m.box(.42, y, s * .032, .80, .06, .016, I, MAT.metal, .003); m.ball(.70, y, s * .043, .014, I, MAT.metal, 6); } }
    m.box(L / 2, H - .07, 0, L - .26, .05, .075, K.snow, 0, .022); m.ball(.07, H + .06, 0, .085, K.snow, 0, 7, 0, .6); m.box(L - .02, H * .62, 0, .07, .06, .16, I, MAT.metal, .006); return m;
  },
  // half of the garage's carriage doors: a framed leaf, crossed braces below, a row of small panes above, long iron straps
  carriage(L, H, side, h0) {
    const m = DLM(), c = [.30, .085, .06], w = [.33, .21, .12], I = K.iron, h = (a, b) => hash2(a, b + h0 * 13, 205), n = 9, d = (L - .10) / n, py = H - .78;
    for (let i = 0; i < n; i++) { const f = m.nv; m.box(.05 + (i + .5) * d, py / 2 + .02, 0, d - .012, py, .05, vary(c, h(i, 1), .4), MAT.wood, .006); grain(m, f, 'up', h(i, 2)); } m.box(L / 2, H - .42, 0, L - .1, .62, .024, [.17, .13, .085], MAT.gloss, 0, .12);
    for (const s of [-1, 1]) { const b = (x, y, a, t, col, dir, z = .042) => { const f = m.nv; m.box(x, y, s * z, a, t, .04, col, MAT.wood, .008); grain(m, f, dir, h(x * 7 | 0, y * 7 | 0)); }; for (const x of [.09, L - .09]) b(x, H / 2, .18, H, vary(w, .4), 'up'); for (const [y, t] of [[.12, .22], [py, .16], [H - .08, .16]]) b(L / 2, y, L - .36, t, vary(w, .7), 'x'); b(L / 2, py / 2 + .08, .15, py - .3, vary(w, .5), 'up'); for (let i = 1; i < 6; i++) b(.18 + i * (L - .36) / 6, H - .42, .05, .56, vary(w, .3), 'up', .02); b(L / 2, H - .42, L - .36, .04, vary(w, .6), 'x', .02);
      for (const e of [0, 1]) for (const g of [-1, 1]) { const x0 = e ? L / 2 + .07 : .18, x1 = e ? L - .18 : L / 2 - .07, W = x1 - x0, T = py - .32, f = m.nv; m.add(DLM().box(0, 0, 0, hypot(W, T) - .09, .10, .028, vary(w, .55).map(v => v * .92), MAT.wood, 0), M.trs(M.id(), (x0 + x1) / 2, .24 + T / 2, s * (.034 + (g > 0 ? .004 : 0)), 0, 0, g * Math.atan2(T, W))); grain(m, f, 'up', .4); }
      for (const y of [.12, py, H - .08]) { m.box(L * .24, y, s * .068, L * .46, .075, .014, I, MAT.metal, .004); m.spike(L * .47, y, s * .068, 1, 0, 0, .15, .045, I, MAT.metal); for (const x of [.12, .42, .75, 1.1]) m.ball(x, y, s * .078, .017, I, MAT.metal, 6, 0, .7); } m.box(L - .10, 1.05, s * .08, .05, .30, .04, I, MAT.metal, .008); }
    for (const y of [.12, py, H - .08]) m.cyl(-.004, y, 0, .03, .16, I, MAT.metal, 'y', 8); return m;
  },
  // a wreath hung on a leaf at x, y. r: how big
  wreath(m, x, y, z, side, r, h) { const k0 = r / .25, N = Math.round(34 * Math.min(1.5, k0)); for (let i = 0; i < N; i++) { const a = i / N * TAU, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; for (let k = DLOW ? 2 : 0; k < 4; k++) { const b = h(i, 20 + k) * TAU, o = [Math.cos(a) * Math.cos(b) - Math.sin(a) * .8, Math.sin(a) * Math.cos(b) + Math.cos(a) * .8, side * Math.abs(Math.sin(b)) * .8]; m.spike(q[0] + (h(i, 30 + k) - .5) * .05 * k0, q[1] + (h(i, 40 + k) - .5) * .05 * k0, q[2] + side * .01, ...o, .13 * k0, (DLOW ? .034 : .022) * k0, vary([.13, .30, .15], h(i, 50 + k), .6), MAT.plain); } if (i % 5 === 1) m.ball(q[0], q[1], z + side * .055 * k0, .026 * k0, [.70, .06, .05], MAT.gloss, 7); if (i % 7 === 3) m.ball(q[0], q[1], z + side * .05 * k0, .03 * k0, K.gold, MAT.metal, 8); }
    const by = y - r, red = [.62, .05, .05]; for (const s of [-1, 1]) { m.add(DLM().ball(0, 0, 0, .075 * k0, red, MAT.cloth, 9, 0, .62), M.trs(M.id(), x + s * .075 * k0, by + .02, z + side * .06 * k0, 0, 0, s * .45)); m.add(DLM().box(0, -.12 * k0, 0, .055 * k0, .24 * k0, .012, red, MAT.cloth), M.trs(M.id(), x + s * .03 * k0, by, z + side * .05 * k0, 0, 0, s * .28)); } m.ball(x, by + .01, z + side * .085 * k0, .036 * k0, red, MAT.cloth, 8); },
  leaf(L, H, side, wreath, h0, lip, kind) {
    if (kind === 'farm') return this.farm(L, H, h0); if (kind === 'carr') { const m = this.carriage(L, H, side, h0); if (wreath) this.wreath(m, L / 2, H * .52, side * .10, side, .36, (a, b) => hash2(a, b, 206)); return m; }
    const m = DLM(), c = [.31, .185, .10], I = K.iron, h = (a, b) => hash2(a, b + h0 * 13, 201), n = Math.max(2, Math.round(L / .33)), w = L / n;
    m.box(L / 2, H / 2, 0, L - .02, H - .02, .03, [.06, .04, .025], 0);
    for (let i = 0; i < n; i++) { const f = m.nv; m.box((i + .5) * w, H / 2 + (h(i, 1) - .5) * .012, 0, w - .012, H - .01 - h(i, 2) * .012, .072, vary(c, h(i, 3), .4), MAT.wood, .009); grain(m, f, 'up', h(i, 4)); }
    for (const y of [.42, H - .42]) for (const s of [-1, 1]) { m.box(L * .43, y, s * .041, L * .84, .085, .014, I, MAT.metal, .004); m.spike(L * .85, y, s * .041, 1, 0, 0, .13, .045, I, MAT.metal); for (let i = 0; i < n; i++) if ((i + .5) * w < L * .84) m.ball((i + .5) * w, y, s * .05, .017, I, MAT.metal, 6, 0, .7); } // straps
    const bk = -side; for (const y of [.18, H / 2, H - .17]) { const f = m.nv; m.box(L / 2, y, bk * .056, L - .10, .15, .042, vary(c, h(y * 9 | 0, 6), .3).map(v => v * .85), MAT.wood, .008); grain(m, f, 'x', h(y * 9 | 0, 7)); }
    for (const y of [.42, H - .42]) m.cyl(-.004, y, 0, .026, .16, I, MAT.metal, 'y', 8);
    if (lip) for (const s of [-1, 1]) { const f = m.nv; m.box(L + .004, H / 2, s * .046, .085, H - .03, .022, vary(c, .3).map(v => v * .8), MAT.wood, .006); grain(m, f, 'up', .37); } // the strip that covers the gap in the middle
    if (L > 1) for (const s of [-1, 1]) { const x = L - .17, z = s * (s === bk ? .09 : .05); m.box(x, 1.08, z, .09, .24, .014, I, MAT.metal, .004); const N = 9; for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, r = .062; m.rod([x + Math.cos(a) * r, 1.05 + Math.sin(a) * r, z + s * .022], [x + Math.cos(b) * r, 1.05 + Math.sin(b) * r, z + s * .022], .010, K.brass, MAT.metal, 5); } }
    if (kind === 'grand') for (const s of [-1, 1]) { // the front door: a raised frame, a band across the middle, curled straps and rows of studs
        const b = (x, y, a, t, dir) => { const f = m.nv; m.box(x, y, s * .05, a, t, .036, vary([.25, .145, .075], h(x * 5 | 0, y * 5 | 0), .3), MAT.wood, .010); grain(m, f, dir, h(x * 3 | 0, 9)); }; for (const x of [.10, L - .10]) b(x, H / 2, .19, H - .02, 'up'); for (const y of [.13, H - .12]) b(L / 2, y, L - .38, .22, 'x'); if (s !== side) b(L / 2, 1.12, L - .38, .16, 'x');
        for (const y of [.42, H - .42]) { m.box(L * .43, y, s * .076, L * .84, .11, .016, I, MAT.metal, .004); for (const e of [-1, 1]) { let p = [L * .62, y]; for (let i = 1; i <= 7; i++) { const a = i * .62, r = .13 - i * .010, q = [L * .62 + Math.sin(a) * r, y + e * (.05 + r * (1 - Math.cos(a)))]; m.rod([p[0], p[1], s * .078], [q[0], q[1], s * .078], .013, I, MAT.metal, 5); p = q; } } }
        for (const x of [.10, L - .10]) for (let i = 0; i < 9; i++) m.ball(x, .2 + i * (H - .4) / 8, s * .07, .020, I, MAT.metal, 6, 0, .7); }
    if (wreath) this.wreath(m, L / 2, kind === 'grand' ? 1.42 : 1.66, side * (kind === 'grand' ? .075 : .085), side, kind === 'grand' ? .40 : .25, h);
    if (kind === 'hatch') { for (const s of [-1, 1]) { const f = m.nv, a = Math.atan2(H - 1.0, L - .3); m.add(DLM().box(0, 0, 0, hypot(L - .3, H - 1.0), .14, .03, vary(c, .3).map(v => v * .85), MAT.wood, 0), M.trs(M.id(), L / 2, H / 2, s * .055, 0, 0, a)); grain(m, f, 'up', .2); } for (let k = 0; k < m.nv; k++) m.p[k * 3 + 2] += side * .11 * (m.p[k * 3 + 1] - .1); } // it leans back into the hood
    return m;
  },
  build(R) {
    const W = World, C = new Map(), get = (L, H, side, wr, v, lip, kind) => { const k = [L.toFixed(3), H.toFixed(2), side, wr, v, lip, kind].join(); if (!C.has(k)) { const f = () => R.mesh(this.leaf(L, H, side, wr, v, lip, kind)), m = f(); DLOW = 1; try { m.lt = f(); } finally { DLOW = 0; } C.set(k, m); } return C.get(k); };
    this.L = DOORS.map((d, i) => {
      if (!d.w) return null; // the heap on the stairs and the boards on the railings: cabin_ways.js
      const w = d.w, X = w.ax === 'x', [u0, u1] = d.o, [s, A, wr] = this.SET[i], st = !!w.st || !!w.fence, kind = w.fence ? 'farm' : w.st ? 'hatch' : i === DN.front ? 'grand' : i === DN.gdoor ? 'carr' : '', y = st ? W.H((d.r[0] + d.r[2]) / 2, d.r[1] + .5, 0) + .05 : (d.up ? HI : LO) + .025, H = w.fence ? 1.35 : st ? 2.7 : 2.44, g = st ? .10 : .068, off = st ? 0 : s * (w.th / 2 + .10), fold = 0, L = (u1 - u0 - g * 2) / (fold ? 4 : 2) - .006, zo = st ? 0 : .05 * s * (X ? -1 : 1), up = u => X ? [u, w.c + off] : [w.c + off, u], c = up((u0 + u1) / 2);
      const q = { d, i, y, s, A: A * Math.PI / 180, fold, L, x: c[0], z: c[1], leaves: [[...up(u0 + g), X ? 0 : -Math.PI / 2, (X ? -1 : 1) * s, zo], [...up(u1 - g), X ? Math.PI : Math.PI / 2, (X ? 1 : -1) * s, -zo]].map(([x, z, yaw, dir, o], k) => ({ x, z, yaw, dir, o, m: get(L, H, dir, wr && !fold ? 1 : 0, (i + k) % 3, k || fold || w.fence || kind === 'carr' ? 0 : 1, kind) })) };
      // over a shut door: its price, and nothing once it is open. No room names, this is somebody's home
      const mid = (u0 + u1) / 2, f = st ? y - .05 : d.up ? HI : LO; const S = [new Mesh(), new Mesh()]; for (const v of [-1, 1]) { const low = !!w.st, D = w.th / 2 + (st ? .10 : .18), yaw = X ? (v > 0 ? Math.PI : 0) : (v > 0 ? -Math.PI / 2 : Math.PI / 2), pr = d.rl ? 'prrl' : d.pw ? 'prpw' : 'pr' + d.cost, pt = o => X ? [mid, w.c + v * o] : [w.c + v * o, mid]; ny = f + (low ? 2.72 : w.fence ? 2.2 : 2.95), [nx, nz] = pt(D), [px, pz] = pt(D + .05);
        const pw = d.pw ? 1.7 : 1.15, ph = pw / (d.pw ? 41 : 28) * 8.4, py = ny - .14; signBoard(S[0], pr, px, py, pz, yaw, pw, ph, .5, false); this.back(S[0], px, py, pz, yaw, pw, ph); }
      q.sg = S.map(m => R.mesh(m)); return q;
    });
  },
  back(m, x, y, z, yaw, w, h) { m.add(new Mesh().box(0, 0, 0, w + .09, h + .09, .075, [.20, .12, .068], MAT.wood, .014), M.trs(M.id(), x, y, z, yaw, 0, 0)); },
  draw(R, cam) {
    if (!this.L) return; const e = cam.eye, fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    for (const q of this.L) { if (!q) continue; const dx = q.x - e[0], dz = q.z - e[2], D = hypot(dx, dz); if (D > 50 || D > 6 && dx * fx + dz * fz < -1) continue; const t = World.doorOpen[q.i] ? clamp(q.d.t ?? 1, 0, 1) : 0, k = t < 1 ? smooth(0, .92, t) + Math.sin(clamp((t - .72) / .28, 0, 1) * Math.PI) * .018 : 1, a = q.A * k; // a small bounce when it meets the wall
      for (const l of q.leaves) { const th = l.yaw + l.dir * a, x = l.x + Math.sin(th) * l.o, z = l.z + Math.cos(th) * l.o; R.draw(l.m, M.trs(M.id(), x, q.y, z, th, 0, 0)); if (q.fold) R.draw(l.m, M.trs(M.id(), x + Math.cos(th) * (q.L + .01), q.y, z - Math.sin(th) * (q.L + .01), l.yaw - l.dir * a * .97, 0, 0)); }
      if (D < 34) R.draw(q.sg[World.doorOpen[q.i] ? 1 : 0], M.id()); }
  },
};
{ const l0 = View.load; View.load = function* (R, mk) { yield* l0.call(this, R, mk); CabDoors.build(R); this.plank.lt = R.mesh(new Mesh().box(0, 0, 0, 2.16, .20, .045, [.34, .22, .12], MAT.wood)); yield 'Hanging the doors'; }; const s0 = View.scene; View.scene = function (dt) { s0.call(this, dt); CabDoors.draw(this.R, this.cam); }; }
// The renderer keeps two pictures of where each lamp reaches: one for the ground floor, one for upstairs. In this house the floor between them is higher than in Favela
{ const p0 = Renderer.prototype.prog; Renderer.prototype.prog = function (v, f, ...z) { if (typeof f === 'string') f = f.replace('smoothstep(4.62,5.02,p.y+n.y*.12)', 'smoothstep(5.50,5.72,p.y+n.y*.16)'); return p0.call(this, v, f, ...z); }; }
