// The Cellar: what lies under O Ninho. A hidden stair behind his office goes down past the packing room, the counting room and the dungeon to the steel door; a second way in is at the foot of the Mosaic Steps.
// The old grid ends at x -48, so the hill is built on it exactly as before and the grid grows sixteen squares to the west afterwards.
// R: one entry for each stretch of floor: [x0, z0, x1, z1], how high it lies, how high the ceiling hangs over it, what it looks like
const CLR = { A: AREAS.push('The Cellar') - 1, W: 16, D: [], S: [], O: [], R: [
  { r: [-47, -42, -46, -40], y: () => HI, h: 2.45, t: 'st' }, { r: [-50, -42, -47, -40], y: () => HI, h: 3.0, t: 'st' }, { r: [-58, -42, -50, -40], y: x => 2.2 + (HI - 2.2) * clamp((x + 57.9) / 7.8, 0, 1), h: 3.0, t: 'st', f: 'x', n: 18 },
  { r: [-61, -42, -58, -39], y: () => 2.2, h: 3.0, t: 'st' }, { r: [-61, -39, -58, -35], y: (x, z) => 2.2 * clamp((-35.1 - z) / 3.8, 0, 1), h: 3.2, t: 'st', f: 'z', n: 10 },
  { r: [-61, -35, -58, -6], y: () => 0, h: 3.2, t: 'c1' }, { r: [-63, -6, -47, -3], y: () => 0, h: 3.4, t: 'c2' }, { r: [-47, -6, -43, -3], y: x => 1.5 * clamp((x + 46.9) / 3.8, 0, 1), h: 3.0, t: 'c2', f: 'x', n: 6 }, { r: [-43, -6, -42, -3], y: () => 1.5, h: 2.5, t: 'c2' },
  { r: [-57, -38, -46, -31], y: () => 0, h: 3.4, t: 'pk' }, { r: [-57, -30, -46, -23], y: () => 0, h: 3.4, t: 'ct' }, { r: [-57, -22, -46, -7], y: () => 0, h: 3.6, t: 'dg' },
  { r: [-58, -34, -57, -32], y: () => 0, h: 2.4, t: 'dr' }, { r: [-58, -28, -57, -26], y: () => 0, h: 2.4, t: 'dr' }, { r: [-58, -20, -57, -18], y: () => 0, h: 2.4, t: 'dr' }, { r: [-50, -31, -48, -30], y: () => 0, h: 2.4, t: 'dr' }, { r: [-55, -23, -53, -22], y: () => 0, h: 2.4, t: 'dr' }, { r: [-53, -7, -51, -6], y: () => 0, h: 2.4, t: 'dr' }],
  CELL: [[-49, -22, -46, -18], [-49, -18, -46, -14], [-49, -14, -46, -10]] }; // the dungeon's three cells. The first is kept shut
{ const U = CLR, at = (x, z) => { for (let i = U.R.length - 1; i >= 0; i--) { const r = U.R[i].r; if (x >= r[0] && x < r[2] && z >= r[1] && z < r[3]) return U.R[i]; } return null; }; U.at = at;
  U.in = (x, z) => x < -42 && z < -2.9 && !!at(x, z);
  const B = (x, z, hx, hz, h, n, yaw = 0) => ({ t: 'b', x, z, hx, hz, yaw, h, n }), K = (x, z, r, h, n) => ({ t: 'c', x, z, r, h, n });
  U.GATE = B(-48.97, -20, .04, 1, 3, 'ugate'); // the first cell's gate
  U.O.push(
    // packing room: two long tables, racks along the back, sacks
    B(-53.6, -36.0, 1.9, .5, .9, 'utable'), B(-51.4, -32.9, 1.9, .5, .9, 'utable'), B(-46.45, -36.28, .42, 1.7, 2.1, 'urack'), B(-56.5, -36.9, .42, .9, 1.2, 'usack'),
    // counting room: the round table, the safe, two pallets of cash, the shelf
    K(-51.6, -26.4, .85, .82, 'uround'), B(-46.55, -26.6, .5, .6, 1.5, 'usafe'), B(-47.4, -23.75, 1.1, .6, 1.25, 'ucash'), B(-55.3, -29.45, 1.2, .42, .95, 'udesk'), B(-56.5, -24.4, .42, .9, 1.9, 'urack'),
    // the dungeon: bars, the walls between the cells, the chair, the bench of tools, the frame with the chains
    B(-47.5, -18, 1.5, .09, 3.4, 'ucw'), B(-47.5, -14, 1.5, .09, 3.4, 'ucw'), B(-47.5, -10, 1.5, .09, 3.4, 'ucw'),
    B(-48.97, -21.48, .04, .48, 3, 'ubar'), B(-48.97, -18.52, .04, .48, 3, 'ubar'), B(-48.97, -17.5, .04, .46, 3, 'ubar'), B(-48.97, -14.5, .04, .46, 3, 'ubar'), B(-48.97, -13.5, .04, .46, 3, 'ubar'), B(-48.97, -10.5, .04, .46, 3, 'ubar'), U.GATE,
    B(-51.2, -21.45, .75, .42, .92, 'utable'), K(-53.2, -13.4, .42, 1.15, 'uchair'), B(-56.5, -14.8, .42, 1.1, .92, 'ubench'), B(-47.0, -7.55, .9, .42, .5, 'utub'), B(-56.4, -8.0, .45, .8, 1.1, 'udrums'),
    // the long corridors
    B(-58.4, -24.2, .3, .7, 1.1, 'ucrates'), B(-60.65, -13.2, .32, .8, 1.1, 'ucrates'), B(-49.6, -3.38, .8, .3, 1.0, 'ucrates'));
  // two ways in, bought together or opened by the raid
  U.D.push({ r: [-47, -42, -46, -40], cost: 1250, g: 'cellar', a: [12, U.A], ax: 'z', to: 'The Cellar', w: 3 }, { r: [-43, -6, -42, -3], cost: 1250, g: 'cellar', a: [7, U.A], ax: 'z', to: 'The Cellar', w: 3 });
  // where the dead break up through the floor: out in the open, never tucked against a wall, or they look like they walk out of it
  U.S.push(...[[-59.4, -29.6, 1, 0], [-59.6, -17.0, -1, 0], [-47.7, -32.7, 1, 0], [-54.9, -32.7, 0, 1], [-52.2, -24.6, 0, 1], [-47.8, -28.7, 1, 0], [-47.4, -16, 1, 0], [-47.4, -12, 1, 0], [-55.3, -20.6, -1, 0], [-50.2, -8.6, 0, 1], [-56.6, -4.5, 0, 1]].map(([x, z, dx, dz]) => ({ x, z, a: U.A, dx, dz, cut: 0 })));
  if (typeof AREAC !== 'undefined') AREAC[U.A] = { css: '#c8483a', col: [.55, .10, .06] }; { const s0 = buildSigns; buildSigns = function () { const n = AREAS.pop(); try { return s0.apply(this, arguments); } finally { AREAS.push(n); } }; } // the sign sheet is full
  // ---- the grid
  const KEYS = W => Object.keys(W).filter(k => ArrayBuffer.isView(W[k])), n0 = GX * GZ, g0 = GX, o0 = OX, FILL = { area: -1, dh: HI, top: -9 };
  const snap = W => { const s = { a: {}, N: W.N, solids: W.solids, wins: W.wins, spawns: W.spawns, pitk: W.pitk, doorOpen: W.doorOpen }; for (const k of KEYS(W)) s.a[k] = W[k]; return s; }, put = (W, s) => { for (const k in s.a) W[k] = s.a[k]; for (const k of ['N', 'solids', 'wins', 'spawns', 'pitk', 'doorOpen']) W[k] = s[k]; };
  const narrow = () => { GX = g0; OX = o0; DOORS.length -= U.D.length; }, wide = () => { GX = g0 + U.W; OX = o0 - U.W; DOORS.push(...U.D); };
  // everything the old grid knew, on the new one, and the cellar's squares in it. s: what the old one held
  const grow = (W, s) => { const w = GX, N = w * GZ; W.N = N; for (const k in s.a) { const a = s.a[k], m = a.length / n0, q = m === 16 ? 4 : 1; if (![1, 2, 16].includes(m)) { W[k] = a; continue; } const b = new a.constructor(N * m); if (FILL[k] !== undefined) b.fill(FILL[k]); for (let l = 0, L = m === 2 ? 2 : 1; l < L; l++) for (let j = 0; j < GZ * q; j++) b.set(a.subarray(l * n0 + j * g0 * q, l * n0 + (j + 1) * g0 * q), l * N + j * w * q + U.W * q); W[k] = b; }
    if (s.pitk) { W.pitk = new Map(); for (const [k, v] of s.pitk) W.pitk.set((k / g0 | 0) * w + k % g0 + U.W, v); }
    for (let j = 0; j < GZ; j++) for (let i = 0; i < U.W; i++) { const k = j * w + i; W.gh[k] = W.H0(i + OX + .5, j + OZ + .5); if (W.top) W.top[k] = 14; }
    U.R.forEach((c, n) => { const [x0, z0, x1, z1] = c.r; for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const k = W.ci(x + .5, z + .5); W.area[k] = U.A; W.kind[k] = 20 + n; W.gh[k] = c.y(x + .5, z + .5); W.roof[k] = 1; W.cl[k] = W.gh[k] + c.h; W.wz[k] = 0; W.obs[k] = 0; if (W.top) W.top[k] = -9; } });
    // the boarded window that was where the lower door is now goes; the rest keep their boards and get new numbers
    W.wins = s.wins.filter(q => !(Math.abs(q.x + 42) < .1 && Math.abs(q.z + 4.5) < .1)); W.wz.fill(0); W.wins.forEach((q, n) => { q.n = n; for (let d = 0; d < 3; d++) for (let u = -1; u <= 1; u++) { const k = W.ci(q.x + q.a * (d + .5) + q.b * u, q.z + q.b * (d + .5) + q.a * u); if (k >= 0) W.wz[k] = n + 1; } });
    W.spawns = [...s.spawns.filter(q => q.w === undefined || W.wins.some(v => Math.abs(v.x + v.a * 2.1 - q.x) < .01 && Math.abs(v.z + v.b * 2.1 - q.z) < .01)), ...U.S]; for (const q of W.spawns) if (q.w !== undefined) q.w = W.wins.find(v => Math.abs(v.x + v.a * 2.1 - q.x) < .01 && Math.abs(v.z + v.b * 2.1 - q.z) < .01).n;
    W.solids = [...s.solids.filter(o => !U.gone(o)), ...U.O]; for (let z = -42; z < -39; z++) for (let x = -46; x < -44; x++) W.obs[W.ci(x + .5, z + .5)] = 0; W.mark(); W._b = null; };
  U.gone = o => o.n === 'desk' && Math.abs(o.x + 45.45) < .1 && Math.abs(o.z + 40.75) < .1; // the side table with the cash stood where the way down is
  const g1 = World.H0; World.H0 = function (x, z) { if (x < -42 && z < -2.9 && this.N > n0) { const k = this.ci(x, z); if (k >= 0 && this.kind[k] >= 20) return U.R[this.kind[k] - 20].y(x, z); } return g1.call(this, x, z); };
  const h0 = World.H; World.H = function (x, z, y) { if (x < -42 && z < -2.9) { const k = this.ci(x, z); if (k >= 0 && this.kind[k] >= 20) return U.R[this.kind[k] - 20].y(x, z); } return h0.call(this, x, z, y); };
  const s0 = World.steps; World.steps = function (x, z) { if (x < -42 && z < -2.9) { const c = at(x, z); if (c) return !!c.f; } return s0.call(this, x, z); };
  const i0 = World.init; World.init = function () { const W = this; i0.apply(W, arguments); W.mapReach(); U.old = snap(W); wide(); grow(W, U.old); W.reset(); };
  const b0 = buildWorld; buildWorld = function () { const W = World; if (Mesh.low || !U.old) return b0.apply(this, arguments); const now = snap(W); let r; narrow(); put(W, U.old); W.reset(); try { r = b0.apply(this, arguments); } finally { U.old = snap(W); wide(); grow(W, U.old); W.rch = now.a.rch; W.reset(); } if (Array.isArray(r)) U.run && U.run(W, r); return r; };
  // the raid goes through here: whatever is still shut opens for it
  const t0 = EG.tick; EG.tick = function () { const v = t0.apply(this, arguments); if (this.s >= 6 && this.s < 10) { const i = DOORS.findIndex(d => d.g === 'cellar'); if (i >= 0 && !World.doorOpen[i]) World.openDoor(i); } return v; };
}
