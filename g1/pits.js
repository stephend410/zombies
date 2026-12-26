// Where the dead come from. Behind every boarded window lies a broken room: the floor has fallen in, a hole in the back wall leads off into the dark, and they climb up out of it to the boards.
// The ones that come out of the ground come out of a hole you can see. Up on the walkways and terraces some railings have given way, and there anybody can jump down.
const PIT = { n: 0, D: 1.5, far: 26,
  // rails that gave way: [x0, z0, x1, z1] lies on a rail of World.rails, out: which way is down
  GAPS: [[-15, 2.9, -15, 5.3, 1, 0], [-4.2, 10, -1.8, 10, 0, 1], [-6, 7, -3.6, 7, 0, -1], [-10.6, -8, -8.2, -8, 0, 1], [28, 4.2, 28, 6.6, 1, 0], [-31, 43.6, -31, 46, -1, 0]],
  NOCUT: [[17.3, -6.5], [17.3, .5]], // floors that somebody laid boards or tiles over: the hole is made of rubble there
  tint: [[.50, .62, .85], [.95, .52, .20], [.55, .75, .50]] };
const pitC = (c, k) => c.map(v => v * k); // one shade of a colour
// a lump turned any way, for rubble
const pitLump = (q, R, x, y, z, w, h, d, c, mt = MAT.conc, t = .5) => q.add(new Mesh().box(0, 0, 0, w, h, d, c, mt, 0), M.trs(M.id(), x, y, z, R() * 3, (R() - .5) * t * 2, (R() - .5) * t * 2));
// ---- the room behind a window. Local: the street towards -z, floor at y0, the wall ends at z0
function pitRoom(q, y0, z0) {
  const R = seeded(9100 + PIT.n++ * 37), D = PIT.D, W = 1.42, zb = 2.36, ze = 2.96, lo = Mesh.low, ER = () => pitC([.085, .058, .040], .55 + R() * .8), BR = () => pitC([.20 + R() * .08, .095, .060], .5 + R() * .7), CO = () => pitC([.23, .22, .20], .55 + R() * .55), zm = (z0 + ze) / 2;
  // sides: a rotten room above, raw earth below. A ceiling with the laths showing
  for (const s of [-1, 1]) { q.box(s * (W + .06), y0 + 1.3, zm, .12, 2.7, ze - z0, [.150, .120, .100], MAT.brick); q.box(s * (W + .05), y0 - D / 2 - .02, zm, .14, D, ze - z0, [.070, .048, .034], MAT.conc); }
  q.box(0, y0 + 2.66, zm, 2.96, .08, ze - z0, [.060, .050, .044], MAT.conc); q.box(0, y0 - D - .05, zm, 2.96, .10, ze - z0, [.045, .032, .024], MAT.conc); q.box(0, y0 + .6 - D / 2, ze + .03, 2.96, 4.3 + D, .06, [.012, .010, .010], 0);
  if (lo) { q.box(0, y0 - .08, (z0 + 1.02) / 2, 2.84, .16, 1.02 - z0, CO(), MAT.conc); for (const s of [-1, 1]) q.box(s * 1.13, y0 + .1, zb, .60, 3.3, .24, BR(), MAT.brick); q.box(0, y0 + 2.25, zb, 1.7, .8, .24, BR(), MAT.brick); return; }
  // what is left of the floor, broken off in steps, with the iron sticking out
  { let x = -W; while (x < W - .02) { const w = Math.min(W - x, .20 + R() * .24), side = Math.abs(x + w / 2) > 1.05, e = side ? 1.25 + R() * .75 : .86 + R() * .30; q.box(x + w / 2, y0 - .075, (z0 + e) / 2, w - .008, .15, e - z0, CO(), MAT.conc); q.box(x + w / 2, y0 - .24, (z0 + e) / 2 - .05, w, .18, e - z0 - .10, ER(), MAT.conc); if (R() < .5) { const a = x + w / 2; q.rod([a, y0 - .09, e - .05], [a + (R() - .5) * .2, y0 - .16 - R() * .16, e + .16 + R() * .22], .011, [.17, .085, .05], MAT.rust, 4); } x += w; } }
  // slabs that slid down into it, a beam, rubble at the bottom: the way they climb
  for (const [x, z, w, d, a, p, r] of [[-.72, 1.42, .78, .62, .25, .78, .12], [.66, 1.36, .66, .74, -.35, .92, -.16]]) q.add(new Mesh().box(0, 0, 0, w, .12, d, CO(), MAT.conc, .012), M.trs(M.id(), x, y0 - .55, z, a, p, r));
  q.rod([-1.3, y0 - .15, 1.5], [.55, y0 - D + .15, 2.1], .06, [.12, .075, .045], MAT.wood, 6); for (let k = 0; k < 13; k++) pitLump(q, R, (R() - .5) * 2.4, y0 - D + .08 + R() * .22, 1.05 + R() * 1.25, .16 + R() * .30, .10 + R() * .18, .16 + R() * .26, R() < .4 ? BR() : R() < .6 ? CO() : ER(), R() < .4 ? MAT.brick : MAT.conc);
  for (let k = 0; k < 6; k++) pitLump(q, R, (R() < .5 ? -1 : 1) * (.55 + R() * .75), y0 + .05, z0 + .12 + R() * .45, .08 + R() * .15, .06 + R() * .08, .08 + R() * .12, R() < .5 ? BR() : CO());
  // the back wall, knocked through from the other side: brick by brick, wide at the hips and closing over the head
  for (let y = -D, i = 0; y < 2.6; y += .20, i++) { const u = (y + .1 - .25) / 1.62, hw = y < .25 ? .80 : u < 1 ? .80 * Math.sqrt(Math.max(0, 1 - u * u)) : 0, off = .06 * Math.sin(y * 3 + PIT.n); for (const s of [-1, 1]) { const a = hw ? Math.max(0, hw + (R() - .4) * .20 + off * s) : 0, w = W - a; if (w > .05) q.box(s * (a + w / 2), y0 + y + .1, zb + (R() - .5) * .05, w, .192, .24, y < -.1 ? ER() : BR(), y < -.1 ? MAT.conc : MAT.brick); if (hw && y > -.1 && R() < .5) q.box(s * (a - .07), y0 + y + .1, zb + (R() - .5) * .10, .16, .17, .19, BR(), MAT.brick); } }
  // laths, a dead wire, a rag, and a board or two still nailed over nothing
  for (let k = 0; k < 4; k++) { const x = -1.1 + k * .72 + R() * .2; q.add(new Mesh().box(0, 0, 0, .07, .03, 1.1 + R() * .8, [.15, .10, .06], MAT.wood, 0), M.trs(M.id(), x, y0 + 2.52 - R() * .10, 1.3 + R() * .5, (R() - .5) * .3, (R() - .5) * .30, 0)); }
  { const x = (R() - .5) * 1.6, l = .4 + R() * .5; q.rod([x, y0 + 2.62, 1.6], [x + .05, y0 + 2.62 - l, 1.62], .010, C.black, 0, 4); q.ball(x + .05, y0 + 2.58 - l, 1.62, .045, [.07, .06, .05], MAT.gloss, 6); }
  q.add(new Mesh().box(0, 0, 0, 1.5, .15, .035, [.13, .085, .05], MAT.wood, 0), M.trs(M.id(), .35 * (R() < .5 ? 1 : -1), y0 + 1.95, zb - .16, 0, 0, (R() - .5) * .9));
}
// ---- the hole in the ground. The square of floor it sits in is left out, and this takes its place
function pitCell(m, x, z, h, col, mat, s) {
  const R = seeded(700 + (x * 71 + z * 13 | 0)), n = 14, cx = x + .5, cz = z + .5, o = [], i = [], b = [], D = .95, y = h(cx, cz); s.x = cx - s.dx * .06; s.z = cz - s.dz * .06;
  for (let k = 0; k < n; k++) { const a = k / n * TAU, c = Math.cos(a), q = Math.sin(a), e = .5 / Math.max(Math.abs(c), Math.abs(q)), r = .37 + R() * .10; o.push([cx + c * e, y, cz + q * e]); i.push([cx + c * r, y, cz + q * r]); b.push([cx + c * r * .82, y - D, cz + q * r * .82]); }
  for (let k = 0; k < n; k++) { const j = (k + 1) % n, e = pitC([.075, .050, .034], .5 + R() * .9); m.quad(i[k], i[j], o[j], o[k], col, mat); const t = P => [P[0], y - .10, P[2]]; m.quad(i[j], i[k], t(i[k]), t(i[j]), col.map(v => v * .5), MAT.conc); m.quad(t(i[j]), t(i[k]), b[k], b[j], e, MAT.conc); m.quad(b[k], b[j], [cx, y - D - .05, cz], [cx, y - D - .05, cz], [.020, .014, .011], MAT.conc); }
}
function pitRubble(at, s, cut) {
  const R = seeded(1700 + (s.x * 71 + s.z * 13 | 0)), W = World, y = W.H(s.x, s.z), q = at(s.x, s.z), lo = Mesh.low, CO = () => pitC([.27, .26, .24], .55 + R() * .6), ok = (x, z) => { const k = W.ci(x, z); return k >= 0 && W.area[k] >= 0 && Math.abs(W.H(x, z) - y) < .05; };
  if (!cut) { const n = 12; for (let k = 0; k < n; k++) { const a = k / n * TAU, b = (k + 1) / n * TAU, r = .44 + .07 * Math.sin(k * 2.7), t = .44 + .07 * Math.sin(((k + 1) % n) * 2.7), P = (a, r, h) => [s.x + Math.cos(a) * r, y + h, s.z + Math.sin(a) * r]; q.quad(P(b, t, .036), P(a, r, .036), [s.x, y + .036, s.z], [s.x, y + .036, s.z], [.012, .009, .008], 0); q.quad(P(b, t + .10, .030), P(a, r + .10, .030), P(a, r, .040), P(b, t, .040), [.05, .035, .025], MAT.conc); } }
  if (lo) return;
  // slabs pushed up from below, leaning away from the hole
  const n = 9; for (let k = 0; k < n; k++) { const a = (k + R() * .5) / n * TAU, r = .56 + R() * .12, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (!ok(x, z) || !ok(x + Math.cos(a) * .2, z + Math.sin(a) * .2)) continue; q.add(new Mesh().box(0, 0, 0, .26 + R() * .22, .075, .24 + R() * .16, CO(), MAT.conc, .010), M.trs(M.id(), x, y + .085, z, Math.PI / 2 - a, -(.35 + R() * .45), (R() - .5) * .3)); }
  for (let k = 0; k < 12; k++) { const a = R() * TAU, r = .52 + R() * .62, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (ok(x, z)) pitLump(q, R, x, y + .03, z, .06 + R() * .12, .05 + R() * .07, .06 + R() * .11, R() < .55 ? pitC([.10, .070, .048], .6 + R() * .8) : CO()); }
  for (let k = 0; k < 3; k++) { const a = R() * TAU, r = .40; q.rod([s.x + Math.cos(a) * r, y - .06, s.z + Math.sin(a) * r], [s.x + Math.cos(a) * (.12 + R() * .1), y + .05 + R() * .14, s.z + Math.sin(a) * (.12 + R() * .1)], .010, [.17, .085, .05], MAT.rust, 4); }
}
// ---- a railing that gave way: posts bent outwards, the ropes hanging, snapped boards over the edge, the rest of it on the ground below
function pitGap(at, g) {
  const [x0, z0, x1, z1, ox, oz] = g, W = World, R = seeded(333 + (x0 * 7 + z0 * 31 | 0)), y = HI, q = at((x0 + x1) / 2, (z0 + z1) / 2), al = z0 === z1, L = hypot(x1 - x0, z1 - z0), P = (u, o, h) => al ? [x0 + u, y + h, z0 + oz * o] : [x0 + ox * o, y + h, z0 + u], RS = [.30, .15, .08], WD = [.30, .20, .12], ST = [.27, .27, .28];
  for (const e of [0, 1]) { const u = e ? L : 0, s = e ? -1 : 1; q.rod(P(u, 0, -.15), P(u + s * .02, .10, .42), .036, ST, MAT.rust, 6); q.rod(P(u + s * .02, .10, .42), P(u + s * .12, .52, .80), .034, ST, MAT.rust, 6); q.rod(P(u, 0, .88), P(u + s * .34, .16, .62), .020, RS, MAT.rust, 5); q.rod(P(u + s * .34, .16, .62), P(u + s * .52, .34, .12), .018, RS, MAT.rust, 5); q.rod(P(u, 0, .50), P(u + s * .28, .22, .30), .018, RS, MAT.rust, 5); q.rod(P(u + s * .28, .22, .30), P(u + s * .30, .30, -.42), .012, C.black, 0, 4); }
  if (!Mesh.low) {
    // the boards at the edge: bright where they snapped
    for (let u = .16; u < L - .1; u += .22 + R() * .06) { const l = .10 + R() * .42, a = (R() - .5) * .3, d = R() < .35 ? -.30 : -.05 - R() * .10, A = P(u, -.14, .028), B = P(u + a, l, .028 + d * l); q.add(new Mesh().box(0, 0, 0, .17, .045, hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), WD.map(v => v * (.55 + R() * .6)), MAT.wood, .006), (() => { const f = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], n = hypot(...f); return M.trs(M.id(), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, Math.atan2(f[0], f[2]), -Math.asin(f[1] / n), 0); })()); for (let k = 0; k < 2; k++) { const e = P(u + a + (R() - .5) * .12, l - .02, .028 + d * l); q.spike(...e, ox + (R() - .5) * .5, d, oz + (R() - .5) * .5, .10 + R() * .12, .020, [.52, .38, .22], MAT.wood); } }
    // and what fell
    const G0 = (u, o) => { const p = P(u, o, 0); return [p[0], W.H(p[0], p[2]), p[2]]; }; for (let k = 0; k < 5; k++) { const [x, h, z] = G0(.2 + R() * (L - .4), .7 + R() * 1.1); if (W.area[W.ci(x, z)] < 0 || W.obs[W.ci(x, z)]) continue; q.add(new Mesh().box(0, 0, 0, .15, .04, .5 + R() * .7, WD.map(v => v * (.5 + R() * .6)), MAT.wood, .005), M.trs(M.id(), x, h + .03 + k * .012, z, R() * 3, (R() - .5) * .10, 0)); } { const [x, h, z] = G0(L * .5, 1.2); q.rod([x - .5, h + .05, z - .3], [x + .1, h + .10, z], .022, RS, MAT.rust, 5); q.rod([x + .1, h + .10, z], [x + .6, h + .04, z - .2], .022, RS, MAT.rust, 5); }
  }
}
// the iron railing upstairs in the station leaves the same gap (the station is built further north and then moved)
{ const r0 = rmRail; rmRail = function (at, a, b, ...o) { for (const g of PIT.GAPS) for (const dz of [0, STZ]) { if (g[0] !== g[2] || a[0] !== g[0] || b[0] !== g[0] || g[1] - dz < a[1] || g[3] - dz > b[1]) continue; r0(at, a, [a[0], g[1] - dz], ...o); r0(at, [a[0], g[3] - dz], b, ...o); return; } return r0(at, a, b, ...o); }; }
{ // ---- into the hill
  const i0 = World.init, d0 = dress, b0 = buildWorld;
  World.init = function () {
    i0.call(this); const W = this, G2 = PIT.GAPS; PIT.n = 0;
    // a rail with a gap in it becomes two rails
    for (const g of G2) { const v = g[0] === g[2], r = W.rails.find(q => !(q[5] && q[5] < 900) && typeof q[4] === 'number' && (q[0] === q[2]) === v && (v ? q[0] === g[0] && q[1] <= g[1] && q[3] >= g[3] : q[1] === g[1] && q[0] <= g[0] && q[2] >= g[2])); if (!r) { console.warn('pits: no rail at', g.join()); continue; } const A = r.slice(), B = r.slice(); if (v) { A[3] = g[1]; B[1] = g[3]; } else { A[2] = g[0]; B[0] = g[2]; } W.rails.splice(W.rails.indexOf(r), 1, ...[A, B].filter(q => hypot(q[2] - q[0], q[3] - q[1]) > .05)); }
    // nobody digs himself out right beside a boarded window: that one goes through the boards. Every other patch of ground gets its hole
    W.spawns = W.spawns.filter(s => s.w !== undefined || s.a === 11 || !W.wins.some(w => Math.abs(w.y - W.H(s.x, s.z)) < 1 && hypot(w.x - s.x, w.z - s.z) < 2.3)); W.pitk = new Map(); PIT.holes = []; for (const s of W.spawns) { if (s.w !== undefined || s.a === 11) continue; const k = W.ci(s.x, s.z); s.cut = !(s.a === 12 && s.x < -22) && !W.deck[k] && !PIT.NOCUT.some(q => hypot(q[0] - s.x, q[1] - s.z) < .8) ? 1 : 0; if (s.cut) W.pitk.set(k, s); PIT.holes.push(s); }
  };
  dress = function (W, at, R) { d0(W, at, R); for (const s of PIT.holes || []) pitRubble(at, s, s.cut); for (const g of PIT.GAPS) pitGap(at, g); };
  buildWorld = function () { PIT.n = 0; return b0(); };
  // ---- a drop over a whole railing costs the dead a long way round, a gap in it nothing: they come down where you do
  World.dropC = function (hi, lo) { const N = this.N, a = hi % N, b = lo % N, x0 = a % GX + OX + .5, z0 = (a / GX | 0) + OZ + .5, x1 = b % GX + OX + .5, z1 = (b / GX | 0) + OZ + .5, y = this.nh(hi); for (const q of this.rails) { if (typeof q[4] !== 'number' || Math.abs(q[4] - y) > 1 || q[5] && this.doorOpen[q[5]]) continue; if (q[0] === q[2]) { if ((x0 - q[0]) * (x1 - q[0]) < 0 && (z0 + z1) / 2 > q[1] + .1 && (z0 + z1) / 2 < q[3] - .1) return this.railC || 160; } else if ((z0 - q[1]) * (z1 - q[1]) < 0 && (x0 + x1) / 2 > q[0] + .1 && (x0 + x1) / 2 < q[2] - .1) return this.railC || 160; } return 24; };
}
{ // ---- the rules at the boards
  const s0 = G.spawn, a0 = G.atWin, c0 = G.crawl, f0 = G.fixTick, z0 = G.zTick, h0 = Net.handle, D = PIT.D, busy = w => G.zs.some(z => z.st === 7 && z.w === w.n);
  Object.assign(G, {
    // he starts at the far end of the hole in the back wall, walks in below, and climbs out at the edge of the floor. As long in all as the old way took, so a round is as hard as it was
    atWin(z, dt, T) {
      const w = World.wins[z.w]; if (!w || z.st !== 6 || (z.up || 0) >= 1) return a0.call(this, z, dt, T);
      const v = Math.max(.3, Math.min(2.2, z.spd * .7)), TT = 1.3 + (2.1 - 1.12) / v, u = Math.min(1, (z.up || 0) + dt / TT), e = .34, y = -D * (1 - smooth(e, 1, u)); z.up = u; z.yaw = w.yaw; z.dp = u < e ? lerp(2.78, 2.05, u / e) : lerp(2.05, 1.12, smooth(e - .05, 1, u)); z.x = w.x + w.a * z.dp + w.b * z.lat; z.z = w.z + w.b * z.dp + w.a * z.lat; z.y = w.y + y; z.cs = u < e ? .8 : .45; z.th = 0;
      if (u >= 1) z.t = 0; if (u > e && !z.pd1) { z.pd1 = 1; this.dust(z.x, w.y - D * .5, z.z, .5); if (Math.random() < .5) Snd.play('zbreath', w.x, w.z); }
    },
    // legs shot off behind the boards: he stays behind the boards. It used to set him free on this side of them
    crawl(z) { if (z.w >= 0 && (z.st === 6 || z.st === 7)) return; c0.call(this, z); },
    // no board goes back up through somebody who is halfway over the sill
    fixTick(dt, w) { if (w && busy(w)) { this.P.bdT = 0; return; } return f0.call(this, dt, w); },
    zTick(dt) {
      z0.call(this, dt); if (!this.host) return;
      for (const z of this.zs) { if (!(z.w >= 0) || z.thr) continue; if (z.st === 6 || z.st === 7) continue; const w = World.wins[z.w], d = (z.x - w.x) * w.a + (z.z - w.z) * w.b, u = (z.x - w.x) * w.b + (z.z - w.z) * w.a; if (d > .1 && d < 3.2 && Math.abs(u) < 1.6 && z.y < w.y + 2.7) { z.st = 6; z.t = 0; z.up = 1; z.crawl = 0; z.dp = clamp(d, .62, 1.12); z.lat = clamp(u, -.5, .5); } else z.thr = 1; } // thrown about by a storm of kites or a blast, he is still on the wrong side of the wall
    },
  });
  // the host sends no height below the street, so a guest works out from how far back he is how deep he stands
  const l0 = Net.lerpZ; Net.lerpZ = function (dt) { l0.call(this, dt); for (const z of G.zs) { if (z.st !== 6 || !(z.w >= 0)) continue; const w = World.wins[z.w], d = (z.x - w.x) * w.a + (z.z - w.z) * w.b; if (d > 1.14) z.y = w.y - D * (1 - clamp((2.05 - d) / .93, 0, 1)); } };
  Net.handle = function (q, k, d) { if (k === 'fix' && this.isHost && World.wins[d] && busy(World.wins[d])) return; return h0.call(this, q, k, d); };
}
{ // ---- the dark behind them: a breath of light far back in the hole, so that whoever comes stands against it. It hangs flat at the far end, drawn only near you
  const glow = c => { const m = new Mesh(), n = 18, S = [0, .25, .5, .76, 1], C = [1, .72, .40, .14, 0], P = (a, r) => [Math.cos(a) * r * (1.25 + .10 * Math.sin(a * 5)), .30 + Math.sin(a) * r * (1.72 + .14 * Math.sin(a * 3 + 1)), 2.915]; for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) { const a = k / n * TAU, b = (k + 1) / n * TAU, o = m.nv; for (const [t, i] of [[a, j], [b, j], [b, j + 1], [a, j + 1]]) { const p = P(t, S[i]); m.v(p[0], p[1], p[2], 0, 0, -1, c.map(v => v * .40 * C[i]), 0, .085, 1); } m.tri(o, o + 1, o + 2); m.tri(o, o + 2, o + 3); m.tri(o, o + 2, o + 1); m.tri(o, o + 3, o + 2); } return m; };
  const l0 = View.load, q0 = View.quest; View.load = function* (R, mk) { yield* l0.call(this, R, mk); this.pitG = PIT.tint.map(c => R.mesh(glow(c))); };
  View.quest = function (dt, t) { q0.call(this, dt, t); const R = this.R, e = this.cam.eye, F = PIT.far; for (const w of World.wins) { const dx = e[0] - w.x, dz = e[2] - w.z, d = hypot(dx, dz); if (d > F || dx * w.a + dz * w.b > .2 || Math.abs(e[1] - w.y) > 6) continue; if (this.pitG) R.draw(this.pitG[w.n % 3], M.trs(M.id(), w.x, w.y, w.z, w.yaw, 0, 0), { noshadow: 1 }); if (d > 13) continue; const c = PIT.tint[w.n % 3], k = smooth(13, 8, d) * (.9 + .1 * Math.sin(t * .7 + w.n)), P = (a, y, s, al) => R.part(w.x + w.a * a, w.y + y, w.z + w.b * a, s, ...c, al * k, 0, 0, 0, 0); P(2.0, -.6, .69, .20); P(2.1, .9, .69, .13); }
    for (const s of PIT.holes || []) { const d = hypot(s.x - e[0], s.z - e[2]); if (d > 15) continue; const y = World.H(s.x, s.z); if (Math.abs(y - e[1]) < 4) R.part(s.x, y - .5, s.z, .38, .75, .42, .16, .30 * smooth(15, 9, d), 0, 0, 0, 0); } }; }
