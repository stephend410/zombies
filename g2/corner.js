// The corner of O Ninho between the Praça Macabra stairs and the Rooftop Party, built again. The old town still stood in it: where the house was cut into it, every triangle whose middle was outside the cut stayed whole, so big slanted slices of the
// old walls hung in front of the new ones, and two walls lay three millimetres apart. All of that goes, cut to the edge, and the outside of the corner is one house from the ground up. Loads after nook.js. Nothing here uses the town's own dice.
const CRN = { SIGN: 1, // 1 = the old neon Rooftop Party sign over the party's edge comes back, with its beam, posts and two lamps
  V: 2, // the door over the Praça Macabra stairs: 1 = gone, a wall with a window in its place; 2 = it stays, and the stairs end earlier, so flat ground lies in front of it
  TOP: -14, D0: '-17,-18,-14,-17', D1: [-16, -18, -13, -17],
  JUNK: [[-3.7, -9.6], [-8.9, -4.9], [-9.9, -2.4], [-6.3, -7.55]] }; // what stood in the way at the foot of the house: the lamp post (its lamp hangs on the wall now), the sandbags, the tipped stall, the tyres
{ // ---- 1. the door beside the bird. It stood half behind the bird's wall; now it opens a metre further along, clear of it
  const C = CRN, d = DOORS.find(q => q.r.join() === C.D0), g = GATES.find(q => q[0] === -15.5 && q[1] === -17.5); C.ok = !!(d && g);
  if (C.ok) { d.r = C.D1.slice(); g[0] = -14.5;
    const l0 = N3.lay; N3.lay = function (W, s) { l0.call(this, W, s); const A = W.ci(-16.5, -17.5), B = W.ci(-13.5, -17.5), M = W.ci(-14.5, -17.5); for (const k of ['kind', 'roof', 'cl', 'deck', 'dh', 'gh', 'top', 'wz', 'obs', 'uobs']) if (W[k]) { const wall = W[k][B], open = W[k][M]; W[k][A] = wall; W[k][B] = open; } W.area[A] = -1; W.area[B] = W.area[M];
      W.solids = W.solids.filter(q => !C.JUNK.some(j => Math.abs(q.x - j[0]) < .05 && Math.abs(q.z - j[1]) < .05));
      W.mark(); W._b = null; };
  }
}
// ---- the door over the stairs. V 2: the steps climb from the same first step, but reach the top at z -14 (six metres, a rise of 19 cm to a tread of 33), so the ground is flat from there on, all the way across, past both sides of the door
// The town is built on the old steps (its dice hang on every height), then the ground there is laid again
if (CRN.V === 2) { const h0 = World.H0, s0 = World.steps; CRN.on = (x, z) => Math.abs(x) <= 4.6 && z > -18.05 && z <= -8; CRN.up2 = z => LO + (HI - LO) * clamp((-8 - z) / (-8 - CRN.TOP), 0, 1);
  World.H0 = function (x, z) { return CRN.up && CRN.on(x, z) ? CRN.up2(z) : h0.call(this, x, z); }; World.steps = function (x, z) { return s0.call(this, x, z) && !(CRN.up && Math.abs(x) < 4 && z <= CRN.TOP && z > -18); };
  const l0 = N3.lay; N3.lay = function (W, s) { l0.call(this, W, s); for (let z = -17.5; z < -8; z++) for (let x = -3.5; x < 4; x++) { const k = W.ci(x, z); if (!W.kind[k]) W.gh[k] = CRN.up2(z); } }; }
CRN.ground = (W, all, at, lo) => { const I_ = v => Math.abs(v - Math.round(v)) < 1e-4; if (all) for (const m of all) { const p = m.p, I = m.i, o = []; for (let k = 0; k < I.length; k += 3) { let y = 1; for (let i = 0; i < 3 && y; i++) { const a = I[k + i] * 3; y = I_(p[a]) && I_(p[a + 2] * 3) && p[a] > -4.01 && p[a] < 4.01 && p[a + 2] > -18.01 && p[a + 2] < -7.99 && p[a + 1] > LO - .01 && p[a + 1] < HI + .003; } if (!y) o.push(I[k], I[k + 1], I[k + 2]); } if (o.length < I.length) m.i = o; }
  if (at) for (let z = -18; z < -8; z++) for (let x = -4; x < 4; x++) { const m = at(x + .5, z + .5), i = x - OX, j = z - OZ, c = C.conc; if (z < CRN.TOP) { m.quad([x, HI, z + 1], [x + 1, HI, z + 1], [x + 1, HI, z], [x, HI, z], [.36, .33, .30], MAT.salt); continue; }
    for (let s = 0; s < 3; s++) { const a = z + s / 3, b = z + (s + 1) / 3, t = CRN.up2(a), u = CRN.up2(b); m.quad([x, t, b], [x + 1, t, b], [x + 1, t, a], [x, t, a], c.map(v => v * (.72 + hash2(i, j * 3 + s, 4) * .2)), MAT.conc); m.quad([x, u, b], [x + 1, u, b], [x + 1, t, b], [x, t, b], c.map(v => v * .7), MAT.conc); } } };
if (CRN.V === 1) { const l0 = N3.lay; N3.lay = function (W, s) { l0.call(this, W, s); const B = W.ci(-4.5, -14.5); for (const z of [-16.5, -15.5]) { const A = W.ci(-4.5, z); for (const k of ['kind', 'roof', 'cl', 'deck', 'dh', 'gh', 'top', 'wz', 'obs', 'uobs']) if (W[k]) W[k][A] = W[k][B]; W.area[A] = -1; } W.mark(); W._b = null; }; const m1 = makeGate; makeGate = function (g) { return Math.abs(g[0] + 4.5) < .1 && Math.abs(g[1] + 16) < .1 ? new Mesh() : m1.apply(this, arguments); }; }
// the three frames that stand in this corner are painted iron, not rust: the one over the stairs and the three in the house's own doors
{ const m0 = makeGate, near = (g, x, z) => Math.abs(g[0] - x) < .1 && Math.abs(g[1] - z) < .1; makeGate = function (g, open) { const m = m0.apply(this, arguments); if (!CRN.ok || !(near(g, 0, -9.5) || near(g, -14.5, -17.5) || near(g, -4.5, -16) || near(g, -19, -18.5))) return m; for (let k = 0; k < m.nv; k++) if (m.e[k * 3] === MAT.rust) { const c = m.c, i = k * 3, y = c[i] > .3 || c[i] > .15 && c[i + 2] < .08; m.e[i] = MAT.metal; const v = y ? [.105, .080, .045] : [.050, .050, .054]; c[i] = v[0]; c[i + 1] = v[1]; c[i + 2] = v[2]; } return m; }; }
CRN.drop = (L, b, cs, f0, thin) => { let n = 0; for (const m of L) { const p = m.p, I = m.i, o = []; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, e = I[k + 1] * 3, f = I[k + 2] * 3, x = (p[a] + p[e] + p[f]) / 3, y = (p[a + 1] + p[e + 1] + p[f + 1]) / 3, z = (p[a + 2] + p[e + 2] + p[f + 2]) / 3; if (x > b[0] && x < b[3] && y > b[1] && y < b[4] && z > b[2] && z < b[5] && (!cs || cs.some(c => Math.abs(m.c[a] - c[0]) < .012 && Math.abs(m.c[a + 1] - c[1]) < .012 && Math.abs(m.c[a + 2] - c[2]) < .012)) && (!f0 || f0([m.c[a], m.c[a + 1], m.c[a + 2]], m.e[a]) && !(thin && m.e[a] === MAT.conc))) n++; else o.push(I[k], I[k + 1], I[k + 2]); } if (o.length < I.length) m.i = o; } return n; };
CRN.OLD = [[.26, .25, .24], [.46, .40, .31], [.46, .20, .11], [.45, .20, .10], [.62, .50, .30], [.39, .19, .10], [.34, .33, .31], [.23, .23, .21], [.03, .14, .10]];
CRN.run = function (W, r) { this.up = 1;
  const town = r.filter(m => !m.cel && !(m.vk && m.vk[0] === 'u') && !m.fine && m.i.length), low = town.map(m => m.low).filter(m => m && m.i.length), all = [...town, ...low];
  // the post in front of the corner and its arm
  SNUG.cut(all, [[-3.96, 1.4, -9.87, -3.42, 9.75, -9.33], [-4.3, 8.5, -9.72, -2.55, 9.75, -9.48]]);
  // leftovers along the wall with the map and the gun, and on both ends of the bird's wall
  this.drop(all, [-14.12, 1.9, -18.09, -3.9, 13.6, -17.5], this.OLD.slice(0, 8)); this.drop(all, [-16.99, 1.9, -30.2, -15.8, 11, -17.5], this.OLD.slice(0, 8));
  // clutter: the rubbish bags in the way of the door beside the bird, the tyres, the sandbags and the tipped stall at the foot of the house, the washing lines across the stairs, and the old party sign whose beam ran into the corner and over the door, with the balloons tied to it
  const every = r.filter(m => !m.cel && !(m.vk && m.vk[0] === 'u') && m.i.length).flatMap(m => m.low && m.low.i.length ? [m, m.low] : [m]); this.drop(every, [-15.995, 4.9, -23.3, -14.2, 5.9, -18.6], null, (c, m) => m === MAT.gloss); for (const b of [[-5.25, 1.504, -7.86, -3.98, 2.3, -6.95], [-6.85, 1.504, -7.86, -5.8, 2.3, -7.05], [-10.35, 1.52, -6.4, -7.5, 2.75, -3.7], [-11.6, 1.52, -3.85, -8.4, 3.3, -1.0], [-4.95, 7.05, -19.5, -3.1, 9.7, -18.3], [3.1, 7.05, -19.5, 4.95, 9.7, -18.3]]) this.drop(every, b);
  SNUG.cut(every, [[-4.3, 4.95, -15.3, 4.08, 7.65, -9.75], ...this.SIGN ? [] : [[-4.2, 4.98, -18.95, 4.2, 9.2, -18.08]]]);
  // his balcony over the Mosaic Steps: vines that came down through the floor at face height, and a stub of an old street house. The tree keeps every vine that hangs outside the rail
  this.drop(every, [-35.3, 8.0, -19.78, -30.9, 11.4, -18.32], null, c => c[1] > c[0] * 1.35 && c[1] > c[2] * 1.7 && c[1] < .22, 1); this.drop(every, [-39.65, 8.45, -19.62, -36.2, 11.95, -18.75], null, c => Math.max(c[0], c[1], c[2]) < .235);
  if (!this.SIGN) W.lamps = W.lamps.filter(q => !(Math.abs(Math.abs(q.x) - 2) < .05 && Math.abs(q.z + 20) < .05 && q.y < 8));
  this.drop(all, [-18.0, 4.99, -21, -17.0, 5.0065, -17], [[.44, .43, .39], [.33, .34, .33], [.286, .253, .20], [.051, .048, .051]]); // two older floors lay in the same place as the house's own, where the covered way meets the corner room
  const CUT = [[-4.52, .5, -18.12, -3.999, 13.87, -7.905], [-4.52, 1.515, -7.92, -3.999, 13.87, -7.80], [-18.0, 1.515, -8.36, -3.999, 4.87, -7.80], [-17.005, 4.6, -18.12, -12.98, 8.395, -16.99], [-17.005, 5.03, -17.0, -13.0, 8.17, -16.76], [-5.05, 5.03, -16.998, -4.4, 8.2, -15.002]];
  for (const g of all) { const P = g.p, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let k = 0; k < P.length; k += 3) for (let i = 0; i < 3; i++) { if (P[k + i] < b[i]) b[i] = P[k + i]; if (P[k + i] > b[i + 3]) b[i + 3] = P[k + i]; } CUT.forEach(c => { if (b[0] < c[3] && b[3] > c[0] && b[1] < c[4] && b[4] > c[1] && b[2] < c[5] && b[5] > c[2]) wmCut(g, c); }); }
  // what stuck out of the old wall over the stairs, but not the steps themselves (a step is a metre wide)
  SNUG.cut(all, [[-4.6, .5, -18.4, -3.35, 13.87, -8.02], [-4.6, 1.515, -8.4, -3.35, 13.87, -7.7]]);
  if (this.V === 2) this.drop(every, [3.6, 4.9, -15.7, 4.9, 5.7, -12.8], null, (c, m) => m === MAT.corr); if (this.V === 2) this.drop(every, [3.6, 3.3, -16.9, 4.06, 5.2, -12.7], [[.34, .33, .31], [.42, .42, .40]]); // a sheet of tin roof on the other side: it hung over the old steps at head height, and would lie at your ankles now
  const by = new Map(r.map(m => [m.vk, m])), keep = [W.lamps, W.lights]; for (const lo of [0, 1]) { const at = (() => { const k = n => (x, z) => { const key = (n ? 'f' + n : '') + Math.floor((x + 200) / 16) + ',' + Math.floor((z + 200) / 16); let m = by.get(key); if (!m) { if (lo) return new Mesh(); by.set(key, m = new Mesh()); m.vk = key; if (n) m.fine = n; else m.low = new Mesh(); r.push(m); } return lo ? n ? new Mesh() : m.low ||= new Mesh() : m; }; const a = k(0); a.F = k(1); return a; })();
    if (lo) { W.lamps = []; W.lights = []; Mesh.low = 1; } try { if (this.V === 2) this.ground(W, lo ? null : all, at, lo); this.build(W, at); } finally { Mesh.low = 0; } } [W.lamps, W.lights] = keep;
  { const L = r.filter(m => !m.cel && !(m.vk && m.vk[0] === 'u') && m.i.length), w = L.map(m => m.low).filter(m => m && m.i.length), B = SNUG.BOX; SNUG.BOX = [-22.5, -31.5, -3.4, -7]; try { this.fl = SNUG.flat(L, .00012, .0025) + SNUG.flat(w, .003, .006); } finally { SNUG.BOX = B; } } return r;
};
CRN.build = function (W, at) {
  const { put, bx } = r2Kit(W, at), lo = !!Mesh.low, R = seeded(8810), P = HQP, G = P.gold, g2 = G.map(v => v * 1.25), F = HI, U = NST.F, T = NST.T, ST = P.st, S2 = ST.map(v => v * .86), SN = P.stn.map(v => v * 1.12), WL = ST.map(v => v * .92), E = FACE.e, S = FACE.s, N = FACE.n, IR = [.05, .05, .055];
  const jit = (c, a, b) => c.map(v => v * (.86 + hash2(a, b, 31) * .26));
  // big dressed stones, in courses. ax 'z': a wall that runs along z and faces +x, its face at f; 'x': along x, facing +z. low(u): how far down it is worth drawing
  const stones = (ax, f, a, b, y0, y1, low) => { const H = .56, n = Math.round((y1 - y0) / H), h = (y1 - y0) / n, put1 = (u, v, y, t, c, d, bev, in_ = 0) => ax === 'z' ? bx(f - in_ - d / 2, (y + t) / 2, (u + v) / 2, d, t - y, v - u, c, MAT.conc, bev) : bx((u + v) / 2, (y + t) / 2, f - in_ - d / 2, v - u, t - y, d, c, MAT.conc, bev);
    if (lo) { put1(a, b, y0, y1, SN, .3, 0); return; } put1(a + .03, b - .03, y0, y1 - .02, SN.map(v => v * .45), .26, 0, .05); // the joints
    for (let k = 0; k < n; k++) { const y = y0 + k * h, m = Math.round((b - a) / 1.18), L = (b - a) / m, o = k % 2 ? L / 2 : 0; for (let i = 0; i <= m; i++) { const u = Math.max(a, a + i * L - o), v = Math.min(b, a + (i + 1) * L - o); if (v - u < .1) continue; if (low && Math.min(low(u), low(v)) > y + h + .02) continue; put1(u + .012, v - .012, y + .012, y + h - .012, jit(SN, i + (ax === 'z' ? 40 : 0), k), .30, .022); } } };
  // ---- the side over the stairs
  const step = z => W.H(-3.5, clamp(z, -17.98, -8.02), 0), X = -4.10;
  stones('z', -3.90, -18.06, -7.92, 1.4, 4.84, step);
  const V1 = CRN.V === 1; for (const [a, b] of V1 ? [[-18.08, -7.86]] : [[-18.08, -17.02], [-14.98, -7.86]]) { bx(-4.16, 4.96, (a + b) / 2, .66, .24, b - a, ST, MAT.conc, .03); }
  if (!V1) bx(-4.2, CRN.V === 2 ? 4.915 : 4.90, -16, .74, .20, 2.0, SN, MAT.conc, .02); // the doorstep
  // the wall itself: round the door, then up to the roof
  const wall = (z0, z1, y0, y1) => bx(-4.31, (y0 + y1) / 2, (z0 + z1) / 2, .42, y1 - y0, z1 - z0, WL, MAT.conc);
  bx(-4.565, 6.52, -17.475, .91, 3.36, .95, WL, MAT.conc); wall(-15.0, -11.5, 4.84, 8.2); wall(-11.5, -7.94, 4.84, 8.2); wall(-18.0, -14.6, 8.2, 13.9); wall(-14.6, -11.2, 8.2, 13.9); wall(-11.2, -7.94, 8.2, U + .02); wall(-11.2, -9.95, U + .02, 13.9);
  bx(-4.10, 8.30, -12.95, .44, .24, 10.24, ST, MAT.conc, .03); bx(-4.06, 8.44, -12.95, .48, .06, 10.28, S2, MAT.conc, .015); // the band between the floors
  // corner stones, long and short
  const quoin = (z, y0, y1, s) => { const n = Math.round((y1 - y0) / .42), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const L = k % 2 ? .46 : .74; if (lo && k) continue; bx(-4.14, lo ? (y0 + y1) / 2 : y0 + (k + .5) * h, z + s * (lo ? .6 : L) / 2, .22, lo ? y1 - y0 : h - .02, lo ? .6 : L, jit(ST, k, Math.round(z)), MAT.conc, .02); } };
  quoin(-7.90, 5.08, 8.18, -1); quoin(-18.02, 5.08, 8.18, 1); quoin(-18.02, 8.47, 13.85, 1);
  // the door: stone jambs, a flat arch with a keystone, a lamp over it
  if (V1) { bx(-4.52, 6.52, -16, .82, 3.36, 2.06, WL, MAT.conc); r2Wall(bx, 'z', -5, -1, -17, -15, F, U - .2, P.grn, lo); }
  else { for (const z of [-17.16, -14.84]) { bx(-4.28, 6.50, z, .76, 2.96, .34, ST, MAT.conc, .025); bx(-4.26, 5.22, z, .84, .40, .42, S2, MAT.conc, .02); bx(-4.26, 7.84, z, .84, .14, .42, S2, MAT.conc, .02); }
  bx(-4.28, 8.04, -16, .76, .32, 2.72, ST, MAT.conc, .025); bx(-4.10, 8.06, -16, .56, .44, .34, S2, MAT.conc, .03); bx(-4.72, 8.06, -16, .56, .28, 2.0, S2.map(v => v * .7), MAT.conc); }
  bx(-4.74, 6.52, -14.90, .46, 3.36, .16, WL, MAT.conc);
  // two barred windows on the stairs, two more storeys of them above, his colours between
  for (const [y, z, w, h, sh] of [[F + .95, -13.1, 1.25, 1.35, 0], [F + .95, -10.2, 1.25, 1.35, 0], ...V1 ? [[F + .95, -16, 1.25, 1.35, 0]] : [], [U + .5, -12.4, 1.4, 1.7, 0]]) put(q => { hqPane(q, w, h, R, sh); }, X, y, z, E);
  const RED = [.27, .018, .022]; for (const z of [-14.35, -10.45]) put(q => { const w = 1.1, h = 2.9, n = lo ? 3 : 9; q.cyl(0, .05, -.10, .035, w + .3, G, MAT.metal, 'x', 7); for (let k = 0; k < n; k++) { const a = -w / 2 + k * w / n, b = a + w / n, u = Math.sin(k * 1.9) * .035 - .10, v = Math.sin((k + 1) * 1.9) * .035 - .10, e = t => -h + .28 - .28 * Math.abs(t / (w / 2)); q.quad([b, e(b), v], [a, e(a), u], [a, 0, u], [b, 0, v], RED.map(c => c * (k % 2 ? 1.1 : 1.45)), MAT.cloth); } q.box(0, -.22, -.15, w, .05, .02, g2, MAT.metal); q.box(0, -2.2, -.15, w, .05, .02, g2, MAT.metal); if (lo) return; hqCut(q, hqEl(0, -1.2, .36, .36, 16), -.17, .02, g2, MAT.metal); hqCut(q, hqEl(0, -1.2, .30, .30, 16), -.18, 0, RED, MAT.cloth); for (let k = 0; k < 8; k++) { const t = k / 8 * TAU; hqCut(q, [[Math.cos(t - .16) * .12, -1.2 + Math.sin(t - .16) * .12], [Math.cos(t + .16) * .12, -1.2 + Math.sin(t + .16) * .12], [Math.cos(t) * .27, -1.2 + Math.sin(t) * .27]], -.187, 0, g2, MAT.metal); } }, X, 11.6, z, E);
  // an iron hand rail up the stairs, held off the wall
  if (!lo) { const q = at(-3.8, -12), h = z => step(z) + .92, x = -3.80; const Z1 = CRN.V === 2 ? -13.9 : -14.5; for (let z = -8.4; z > Z1; z -= 1.5) { const e = Math.max(z - 1.5, Z1); q.rod([x, h(z), z], [x, h(e), e], .026, IR, MAT.metal, 7); q.rod([x, h(z) - .02, z], [-3.95, h(z) - .10, z], .014, IR, MAT.metal, 5); } }
  // across from the door the walkway's wall is only waist high now that the ground is level with it, and there is no way over: a fence of iron spears on top says so
  if (CRN.V === 2) at(3.86, -16.6).lathe(3.86, HI, -16.6, [[.21, 0], [.20, .12], [.155, .34], [.128, .62], [.10, .64]], 10, C.conc.map(v => v * .8), MAT.conc); // the lamp post keeps a foot on the new ground
  if (CRN.V === 2) { const q = at(4.95, -15), x = 4.95, y0 = 5.9, y1 = 7.75, a = -17.75, b = -12.55, n = 33; for (const y of [6.16, 7.46]) q.box(x, y, (a + b) / 2, .045, .045, b - a, IR, MAT.metal); for (let k = 0; k <= n; k += lo ? 3 : 1) { const z = lerp(a, b, k / n), post = k % 11 === 0, w = post ? .075 : .026; q.box(x, (y0 + y1) / 2, z, w, y1 - y0, w, IR, MAT.metal); if (!lo) q.lathe(x, y1, z, post ? [[.060, 0], [.075, .05], [.045, .11], [0, .15]] : [[.014, 0], [.034, .05], [0, .19]], 6, G, MAT.metal); } }
  // the lamp that stood in front of the corner hangs from it now, wires and all
  { const q = at(-3.7, -9.6), y = 9.35; bx(-4.06, y - .1, -9.6, .10, .60, .26, IR, MAT.metal, .02); q.rod([-4.08, y, -9.6], [-2.9, y - .02, -9.6], .032, IR, MAT.metal, 7); q.rod([-4.08, y - .34, -9.6], [-3.3, y - .02, -9.6], .020, IR, MAT.metal, 6); q.rod([-2.9, y - .02, -9.6], [-2.9, 8.68, -9.6], .012, IR, MAT.metal, 5); bx(-3.7, 9.12 + .35, -9.6, .9, .07, .07, C.wood, MAT.wood); const l = W.lamps.length, g = W.lights.length; lamp(q, -2.9, 8.51, -9.6, SODIUM.map(v => v * .001), 1); W.lamps.length = l; W.lights.length = g; }
  // ---- the side on the square, under the arcade: the same stone, a lip, and two iron lamps
  stones('x', -7.90, -18.0, -3.90, 1.4, 4.84); bx(-10.98, 4.95, -8.02, 14.16, .22, .46, ST, MAT.conc, .03);
  // the end of the arcade: a stone pier in place of the blank box
  bx(-4.56, 6.62, -8.22, .98, 3.1, .62, WL, MAT.conc, .02); for (const [y, h, e] of [[5.22, .34, .10], [8.06, .22, .10]]) bx(-4.56, y, -8.22, .98 + e, h, .62 + e, ST, MAT.conc, .03); 
  // ---- the door beside the bird
  { const D = P.stn.map(v => v * .9); for (let x = -16; x < -13; x++) bx(x + .5, F - .1, -17.52, .985, .20, 1.16, jit(SN, x, 3), MAT.conc, .012); // the threshold
    bx(-16.5, 6.6, -17.56, .985, 3.48, .88, WL, MAT.conc); r2Wall(bx, 'x', -17, 1, -17, -16, F, U - .2, P.grn, lo); bx(-17.0, 6.6, -17.5, .06, 3.4, 1.0, P.grn, MAT.conc); // the piece of wall that closes the old half of it
    for (const [x, s] of [[-16, 1], [-13, -1]]) { bx(x + s * .06, 6.55, -17.55, .14, 3.1, 1.10, S2, MAT.conc, .015); }
    bx(-14.5, 8.22, -17.5, 3.02, .34, 1.0, S2.map(v => v * .75), MAT.conc);
    bx(-12.72, 6.62, -18.05, .56, 3.24, .28, S2, MAT.conc, .025); bx(-12.72, 5.24, -18.07, .68, .48, .36, SN, MAT.conc, .02); bx(-14.35, 8.32, -18.07, 3.5, .30, .32, ST, MAT.conc, .03); bx(-14.35, 8.50, -18.09, 3.62, .07, .40, S2, MAT.conc, .015); }
  // ---- the wall with the map and the gun: a stone foot and a band, the same as the bird's wall has
  bx(-8.5, 5.42, -17.95, 7.9, .84, .20, SN, MAT.conc, .01); bx(-8.5, 5.87, -17.97, 7.9, .08, .26, S2, MAT.conc, .012); bx(-8.3, 8.32, -17.98, 8.6, .24, .20, ST, MAT.conc, .025); bx(-8.3, 8.46, -18.0, 8.66, .06, .26, S2, MAT.conc, .012);
  for (const x of [-4.28]) bx(x, 7.05, -17.98, .40, 2.3, .16, S2, MAT.conc, .02); quoin2(-4.0);
  function quoin2(x) { const n = 13; for (let k = 0; k < n; k++) { const L = k % 2 ? .46 : .74; if (lo) continue; bx(x - L / 2 + .02, 8.5 + (k + .5) * .41, -17.98, L, .39, .14, jit(ST, k, 9), MAT.conc, .02); } }
};
{ const b0 = buildWorld; buildWorld = function () { const r = b0.apply(this, arguments); return Mesh.low || !Array.isArray(r) || !CRN.ok ? r : CRN.run(World, r); }; }
