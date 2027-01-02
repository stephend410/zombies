// Where the stops end along the line, and why: rails along it, and gates over the track that swing shut behind the train.
// It goes after train_halt.js. World.push stops you exactly where these stand, so there is never a wall you cannot see.
PICS.push(['t_gate', 48, 8, board('NO ROAD BEYOND', '#2a1a10', '#d9c391', '#0d0704')]);
const EDGE = { z0: -79, z1: 93.5, xl: -15, xr: 12, k: 1,
  make() { const p = new Mesh(), R = seeded(913), G = TN.GREY, c = LCOL.wood, C = f => mul(c, f * (.75 + R() * .5)), W = (x, y, z, w, h, d, k, b = .012) => p.box(x, y, z, w, h, d, k, 46, b), iron = [.10, .11, .11], { z0, z1, x1 } = TOWN, g0 = mul(G[2], .62), g1 = mul(G[1], .8);
    // stones, and two more houses further off, so the place does not just stop
    for (const [x, z, r] of [[-17.5, -70, 2.6], [-18.5, -66, 1.7], [-17, 95, 2.2]]) { LP3.boulder(p, x, -.1, z, r, R() * 90); LP3.boulder(p, x + r * (R() - .5) * 2.4, -.1, z + r * 1.1, r * .55, R() * 90); }
    return p; },
  line() { const p = new Mesh(), R = seeded(914), c = LCOL.wood, C = f => mul(c, f * (.75 + R() * .5)), iron = [.10, .11, .11], { z0, z1 } = TOWN;
    // rails along the line: the far side, and both sides past the ends of the boardwalk
    const F = (x, a, b) => { for (let z = a; z <= b + .01; z += (b - a) / Math.round((b - a) / 2.7)) p.rod([x, -.2, z], [x + (R() - .5) * .08, 1.55, z], .085, C(1), 46, 7); for (const y of [.5, .95, 1.38]) for (let z = a; z < b - .1; z += (b - a) / Math.round((b - a) / 5.4)) { const l = (b - a) / Math.round((b - a) / 5.4); if (R() > .06) p.add(new Mesh().box(0, 0, 0, .06, .13, l, C(1.05), 46, .01), M.trs(M.id(), x, y, z + l / 2, 0, (R() - .5) * .016, 0)); } };
    F(this.xl, this.z0, this.z1); F(this.xr, this.z0, z0); F(this.xr, z1, this.z1);
    for (const z of [this.z0, this.z1]) { for (const [a, b] of [[this.xl, -3.4], [3.4, this.xr]]) { const n = Math.round((b - a) / 2.5); for (let i = 0; i <= n; i++) p.rod([lerp(a, b, i / n), -.2, z], [lerp(a, b, i / n), 1.55, z], .085, C(1), 46, 7); for (const y of [.5, .95, 1.38]) p.box((a + b) / 2, y, z, b - a, .13, .06, C(1), 46, .01); } for (const s of [-1, 1]) { p.rod([s * 3.35, -.2, z], [s * 3.35, 2.5, z], .15, [.62, .58, .50], 46, 9); p.box(s * 3.35, 2.66, z, .2, .3, .2, [1, .22, .10], 0, .02, .7); p.box(s * 3.35, 2.85, z, .28, .06, .28, iron, MAT.metal, .01); } }
    return p; },
  // one leaf of the gate over the track, hung at x 0
  leaf() { const p = new Mesh(), R = seeded(17), w = 3.25, P = [.66, .62, .54]; for (const y of [.35, .85, 1.35]) p.box(w / 2, y, 0, w, .12, .07, mul(P, .7 + R() * .3), 46, .01); for (const x of [.06, w - .06]) p.box(x, .87, 0, .12, 1.2, .09, mul(P, .8), 46, .01); p.add(new Mesh().box(0, 0, 0, 3.3, .10, .05, mul(P, .75), 46, .01), M.trs(M.id(), w / 2, .85, .05, 0, 0, .30)); p.cyl(w / 2, .85, .07, .36, .04, [.55, .05, .03], MAT.metal, 'z', 20); return p; } };
{ const m0 = HALTV.make, l0 = HALTV.load, d0 = HALTV.draw, u0 = World.push;
  HALTV.make = function () { const L = m0.call(this); L.push(EDGE.make()); return L; };
  HALTV.load = function (R) { l0.call(this, R); EDGE.lf = R.mesh(EDGE.leaf()); EDGE.ln = R.mesh(EDGE.line()); };
  EDGE.gates = function (R, t, z) { if (Math.abs(z) > 300 || !EDGE.lf) return; const dt = Math.min(.05, Math.max(0, t - (EDGE.lt ?? t))); EDGE.lt = t; EDGE.k = clamp(EDGE.k + (Train.st === 2 ? -dt : dt) * .6, 0, 1); if (EDGE.ln) R.draw(EDGE.ln, M.trs(M.id(), 0, 0, z, 0, 0, 0)); const a = smooth(0, 1, EDGE.k) * 1.62; for (const Z of [EDGE.z0, EDGE.z1]) { R.draw(EDGE.lf, M.trs(M.id(), -3.3, 0, z + Z, a * (Z < 0 ? 1 : -1), 0, 0)); R.draw(EDGE.lf, M.trs(M.id(), 3.3, 0, z + Z, Math.PI - a * (Z < 0 ? 1 : -1), 0, 0)); } };
  HALTV.draw = function (R, t) { d0.call(this, R, t); if (Trip.tu && this.m) EDGE.gates(R, t, Train.s - Trip.tu); };
  // you stop where the wood stands: in the street at the log walls, beside the line at the rails
  World.push = function (p, r, y, rail) { const z = p.z - this.tz, line = this.town && p.x < 55 && (z < TOWN.z0 || z > TOWN.z1); if (line && p.x > TOWN.st - r) { if (p.x < TOWN.st + .45) p.x = TOWN.st - r - .06; } u0.call(this, p, r, y, rail); if (this.town && p.x < TOWN.st && (y === undefined || y < 1)) p.z = clamp(p.z, EDGE.z0 + this.tz + r, EDGE.z1 + this.tz - r); }; }
