// The cabin's doors: heavy plank leaves with iron straps that swing open and stay against the wall, and the boards over them that say where they go and what they cost.
const CabDoors = {
  // s: the side a door swings to (1: +z or +x), a: how far it opens, in degrees. The stairs door folds in four, there is no wall beside it
  SET: [[-1, 174, 1], [1, 174], [1, 174], [1, 172, 1], [-1, 174], [1, 174], [-1, 100, 1], [-1, 86], [-1, 172], [-1, 166], [1, 88], [1, 87], [-1, 174, 1], [-1, 174], [1, 174], [1, 174, 1]],
  leaf(L, H, side, wreath, h0, lip) {
    const m = new Mesh(), c = [.31, .185, .10], I = K.iron, h = (a, b) => hash2(a, b + h0 * 13, 201), n = Math.max(2, Math.round(L / .33)), w = L / n;
    m.box(L / 2, H / 2, 0, L - .02, H - .02, .03, [.06, .04, .025], 0);
    for (let i = 0; i < n; i++) { const f = m.nv; m.box((i + .5) * w, H / 2 + (h(i, 1) - .5) * .012, 0, w - .012, H - .01 - h(i, 2) * .012, .072, vary(c, h(i, 3), .4), MAT.wood, .009); grain(m, f, 'up', h(i, 4)); }
    for (const y of [.42, H - .42]) for (const s of [-1, 1]) { m.box(L * .43, y, s * .041, L * .84, .085, .014, I, MAT.metal, .004); m.spike(L * .85, y, s * .041, 1, 0, 0, .13, .045, I, MAT.metal); for (let i = 0; i < n; i++) if ((i + .5) * w < L * .84) m.ball((i + .5) * w, y, s * .05, .017, I, MAT.metal, 6, 0, .7); } // straps
    const bk = -side; for (const y of [.18, H / 2, H - .17]) { const f = m.nv; m.box(L / 2, y, bk * .056, L - .10, .15, .042, vary(c, h(y * 9 | 0, 6), .3).map(v => v * .85), MAT.wood, .008); grain(m, f, 'x', h(y * 9 | 0, 7)); }
    for (const y of [.42, H - .42]) m.cyl(-.004, y, 0, .026, .16, I, MAT.metal, 'y', 8);
    if (lip) for (const s of [-1, 1]) { const f = m.nv; m.box(L + .004, H / 2, s * .046, .085, H - .03, .022, vary(c, .3).map(v => v * .8), MAT.wood, .006); grain(m, f, 'up', .37); } // the strip that covers the gap in the middle
    if (L > 1) for (const s of [-1, 1]) { const x = L - .17, z = s * (s === bk ? .09 : .05); m.box(x, 1.08, z, .09, .24, .014, I, MAT.metal, .004); const N = 9; for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, r = .062; m.rod([x + Math.cos(a) * r, 1.05 + Math.sin(a) * r, z + s * .022], [x + Math.cos(b) * r, 1.05 + Math.sin(b) * r, z + s * .022], .010, K.brass, MAT.metal, 5); } }
    if (wreath) { const x = L / 2, y = 1.66, z = side * .085, r = .25; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; for (let k = 0; k < 4; k++) { const b = h(i, 20 + k) * TAU, o = [Math.cos(a) * Math.cos(b) - Math.sin(a) * .8, Math.sin(a) * Math.cos(b) + Math.cos(a) * .8, side * Math.abs(Math.sin(b)) * .8]; m.spike(q[0] + (h(i, 30 + k) - .5) * .05, q[1] + (h(i, 40 + k) - .5) * .05, q[2] + side * .01, ...o, .13, .022, vary([.13, .30, .15], h(i, 50 + k), .6), MAT.plain); } if (i % 5 === 1) m.ball(q[0], q[1], z + side * .055, .026, [.70, .06, .05], MAT.gloss, 7); if (i % 7 === 3) m.ball(q[0], q[1], z + side * .05, .03, K.gold, MAT.metal, 8); }
      const by = y - r, red = [.62, .05, .05]; for (const s of [-1, 1]) { m.add(new Mesh().ball(0, 0, 0, .075, red, MAT.cloth, 9, 0, .62), M.trs(M.id(), x + s * .075, by + .02, z + side * .06, 0, 0, s * .45)); m.add(new Mesh().box(0, -.12, 0, .055, .24, .012, red, MAT.cloth), M.trs(M.id(), x + s * .03, by, z + side * .05, 0, 0, s * .28)); } m.ball(x, by + .01, z + side * .085, .036, red, MAT.cloth, 8); }
    return m;
  },
  build(R) {
    const W = World, C = new Map(), get = (L, H, side, wr, v, lip) => { const k = [L.toFixed(3), H.toFixed(2), side, wr, v, lip].join(); if (!C.has(k)) C.set(k, R.mesh(this.leaf(L, H, side, wr, v, lip))); return C.get(k); };
    this.L = DOORS.map((d, i) => {
      const w = d.w, X = w.ax === 'x', [u0, u1] = d.o, [s, A, wr] = this.SET[i], st = !!w.st, y = i === 11 ? .70 : (d.up ? HI : LO) + .025, H = i === 11 ? 2.42 : i === 7 ? 2.47 : 2.44, g = st ? .16 : .068, off = st ? 0 : s * (w.th / 2 + .10), fold = i === 7, L = (u1 - u0 - g * 2) / (fold ? 4 : 2) - .006, zo = st ? 0 : .05 * s * (X ? -1 : 1), up = u => X ? [u, w.c + off] : [w.c + off, u], c = up((u0 + u1) / 2);
      const q = { d, i, y, s, A: A * Math.PI / 180, fold, L, x: c[0], z: c[1], leaves: [[...up(u0 + g), X ? 0 : -Math.PI / 2, (X ? -1 : 1) * s, zo], [...up(u1 - g), X ? Math.PI : Math.PI / 2, (X ? 1 : -1) * s, -zo]].map(([x, z, yaw, dir, o], k) => ({ x, z, yaw, dir, o, m: get(L, H, dir, wr && !fold ? 1 : 0, (i + k) % 3, k || fold ? 0 : 1) })) };
      // the boards over the door: name and price while it is shut, the name alone when it is open
      const mid = (u0 + u1) / 2, f = i === 11 ? .72 : d.up ? HI : LO, side = v => { const x = X ? mid : w.c + v * .9, z = X ? w.c + v * .9 : mid; return W.areaAt(x, z, d.up ? HI : W.H(x, z, 0)); }; const S = [new Mesh(), new Mesh()]; for (const v of [-1, 1]) { const a = side(-v), low = i === 10 && v > 0 || i === 11 && v > 0, D = w.th / 2 + (st ? .10 : .18), yaw = X ? (v > 0 ? Math.PI : 0) : (v > 0 ? -Math.PI / 2 : Math.PI / 2), pr = d.pw ? 'prpw' : 'pr' + d.cost, pt = o => X ? [mid, w.c + v * o] : [w.c + v * o, mid]; const nw = low ? 1.5 : 1.95, ny = f + (low ? 2.52 : 2.95) + (i === 7 ? .02 : 0), [nx, nz] = pt(D + (low ? .06 : i === 11 ? .12 : 0)), [px, pz] = pt(D + .05);
        for (const m of S) { signBoard(m, 'ar' + a, nx, ny, nz, yaw, nw, nw / 41 * 8.4, .34, false); this.back(m, nx, ny, nz, yaw, nw, nw / 41 * 8.4); } const pw = d.pw ? 1.7 : 1.15, ph = pw / (d.pw ? 41 : 28) * 8.4, py = ny - nw / 41 * 4.2 - ph / 2 - .07; signBoard(S[0], pr, px, py, pz, yaw, pw, ph, .5, false); this.back(S[0], px, py, pz, yaw, pw, ph); const cx = Math.cos(yaw), sx = Math.sin(yaw); for (const e of [-1, 1]) S[0].rod([nx + e * cx * pw * .4, ny - .1, nz - e * sx * pw * .4], [px + e * cx * pw * .4, py + ph * .4, pz - e * sx * pw * .4], .008, K.iron, MAT.metal, 4); }
      q.sg = S.map(m => R.mesh(m)); return q;
    });
  },
  back(m, x, y, z, yaw, w, h) { m.add(new Mesh().box(0, 0, 0, w + .09, h + .09, .075, [.20, .12, .068], MAT.wood, .014), M.trs(M.id(), x, y, z, yaw, 0, 0)); },
  draw(R, cam) {
    if (!this.L) return; const e = cam.eye, fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    for (const q of this.L) { const dx = q.x - e[0], dz = q.z - e[2], D = hypot(dx, dz); if (D > 50 || D > 6 && dx * fx + dz * fz < -1) continue; const t = World.doorOpen[q.i] ? clamp(q.d.t ?? 1, 0, 1) : 0, k = t < 1 ? smooth(0, .92, t) + Math.sin(clamp((t - .72) / .28, 0, 1) * Math.PI) * .018 : 1, a = q.A * k; // a small bounce when it meets the wall
      for (const l of q.leaves) { const th = l.yaw + l.dir * a, x = l.x + Math.sin(th) * l.o, z = l.z + Math.cos(th) * l.o; R.draw(l.m, M.trs(M.id(), x, q.y, z, th, 0, 0)); if (q.fold) R.draw(l.m, M.trs(M.id(), x + Math.cos(th) * (q.L + .01), q.y, z - Math.sin(th) * (q.L + .01), l.yaw - l.dir * a * .97, 0, 0)); }
      if (D < 34) R.draw(q.sg[World.doorOpen[q.i] ? 1 : 0], M.id()); }
  },
};
{ const l0 = View.load; View.load = function* (R, mk) { yield* l0.call(this, R, mk); CabDoors.build(R); yield 'Hanging the doors'; }; const s0 = View.scene; View.scene = function (dt) { s0.call(this, dt); CabDoors.draw(this.R, this.cam); }; }
