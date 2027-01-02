// Where a body may put its feet: for everybody the game walks (the dead, the elves, the big ones, the thief, the reindeer), not for the players, who have their own rules in input and feel.
// The rails of the gallery, the big stairs and the deck are walls to them, the open sides of the deck's steps too; nobody steps up a ledge or slips through a thin wall when the game runs slowly.
const FEET = {
  R: .30,      // how close a middle may come to a rail
  LEDGE: .42,  // the highest step anybody takes at once, in metres
  sides: null,
  // the rails of the plan, and the sides of the deck's steps where they stand higher than a step above the snow. [x0, z0, x1, z1, how high it is at a place along it]
  list() {
    const L = World.rails; if (this.of === L && this.on === L.length && this.sides) return this.sides; this.of = L; this.on = L.length; const S = this.sides = L.map(q => [q[0], q[1], q[2], q[3], q[4] === 'c' ? u => World.climbY(u) : () => q[4], q[5]]);
    for (const [x, o] of [[DKS[0], -.5], [DKS[2], .5]]) { const up = z => World.H(x - o, z, 0); let z0 = DKS[3]; while (z0 > DKS[1] && up(z0 - .25) - World.H(x + o, z0 - .25, 0) > this.LEDGE - .1) z0 -= .25; if (z0 < DKS[3]) S.push([x, z0, x, DKS[3], up]); } return S;
  },
  // out of the rails, to the side it is on
  out(p, r, y) { let hit = false; for (const q of this.list()) { if (q[5] !== undefined && World.doorOpen[q[5]]) continue; /* boards knocked out */ const v = q[0] === q[2], a = v ? p.z : p.x, d = v ? p.x - q[0] : p.z - q[1]; if (d >= r || d <= -r || a < q[v ? 1 : 0] - r || a > q[v ? 3 : 2] + r) continue; const u = clamp(a, q[v ? 1 : 0], q[v ? 3 : 2]), L = q[4](u); if (y < L - 1.05 || y > L + 1.2) continue; if (a === u) { if (v) p.x = q[0] + (d < 0 ? -r : r); else p.z = q[1] + (d < 0 ? -r : r); hit = true; } else { const e = a - u, l = hypot(e, d); if (l >= r || l < 1e-5) continue; if (v) { p.x = q[0] + d / l * r; p.z = u + e / l * r; } else { p.x = u + e / l * r; p.z = q[1] + d / l * r; } hit = true; } } return hit; },
  // does a straight step from one place to another cross a rail?
  cross(ax, az, bx, bz, y0, y1, pad = 0) { for (const q of this.list()) { if (q[5] !== undefined && World.doorOpen[q[5]]) continue; /* boards knocked out */ const v = q[0] === q[2], a = v ? ax - q[0] : az - q[1], b = v ? bx - q[0] : bz - q[1]; if (a * b > 0 || a === b) continue; const t = a / (a - b), u = v ? lerp(az, bz, t) : lerp(ax, bx, t); if (u < q[v ? 1 : 0] - pad || u > q[v ? 3 : 2] + pad) continue; const L = q[4](clamp(u, q[v ? 1 : 0], q[v ? 3 : 2])), y = lerp(y0, y1, t); if (y > L - 1.05 && y < L + 1.2) return true; } return false; },
  // may it go from here to there in one go?
  may(ax, az, y, bx, bz) { const W = World; if (W.ci(bx, bz) < 0) return false; if (hypot(bx - ax, bz - az) > .12 && (W.wallLine(ax, az, bx, bz, y + 1, 0) || this.cross(ax, az, bx, bz, y, y))) return false; return W.H(bx, bz, y) - Math.max(y, W.H(ax, az, y)) < this.LEDGE; },
  // after a step: whoever went through something goes back, or along it
  keep(b, x0, z0, y0) { const m = hypot(b.x - x0, b.z - z0); if (m < 1e-4 || m > 1.2 || this.may(x0, z0, y0, b.x, b.z)) return; const x = b.x, z = b.z; if (this.may(x0, z0, y0, x, z0)) b.z = z0; else if (this.may(x0, z0, y0, x0, z)) b.x = x0; else { b.x = x0; b.z = z0; } const h = World.H(b.x, b.z, y0); if ((!b.vy || b.y < h) && Math.abs(h - y0) < this.LEDGE) { b.y = h; b.vy = 0; } },
  // coming down beside a floor: the head never stays in it
  duck(b) { const h = World.H(b.x, b.z, b.y); if (b.elf || b.crawl || b.y - h < .3) return; const c = World.ceil(b.x, b.z, b.y); if (b.y + 1.74 > c) b.y = Math.max(h, c - 1.74); },
  // who walks on its own feet just now, and is not climbing in, jumping, or hanging on something
  walks: z => z.creep ? z.m !== 0 && z.m !== 6 && z.m !== 8 : z.elf ? z.st > 0 && z.st < 5 : z.kr ? 0 : z.st > 0 && z.st < 6 || z.dog,
};
{ const p0 = World.push, c0 = World.clearLine, b0 = World.build, z0 = G.zTick, from = [];
  // The players pass a fourth thing: they slide along rails in a way of their own
  World.push = function (p, r, y, rail) { p0.call(this, p, r, y, rail); if (rail || y === undefined) return; for (let i = 0; i < 2 && FEET.out(p, Math.min(r, FEET.R), y); i++) p0.call(this, p, r, y); };
  World.clearLine = function (ax, az, bx, bz, ay, by) { return c0.call(this, ax, az, bx, bz, ay, by) && !(ay !== undefined && FEET.cross(ax, az, bx, bz, ay, by, .25)); };
  G.zTick = function (dt) { const Z = this.zs; let n = 0; for (const z of Z) if (FEET.walks(z)) { const q = from[n] ||= [0, 0, 0, 0]; q[0] = z; q[1] = z.x; q[2] = z.z; q[3] = z.y; n++; } z0.call(this, dt); for (let i = 0; i < n; i++) { const q = from[i], z = q[0]; if (FEET.walks(z) && !z.dying) { FEET.keep(z, q[1], q[2], q[3]); FEET.duck(z); } q[0] = null; } };
  // the way finding knows the steps' sides as shut (it already knows the rails)
  World.build = function () { b0.call(this); const E = this.edge[0]; FEET.sides = null; for (const q of FEET.list().slice(this.rails.length)) for (let z = Math.floor(q[1]); z < q[3]; z++) { const k = this.ci(q[0] - .5, z + .5) * 2; if (E[k] === -1) E[k] = -2; } };
}

// ---- eyes that stay in their heads ----
// add(what, where, bone) ties a finished piece to one bone of a body. cabin_wild.js puts a function of its own in its place that passes on only the first two, so eyes, noses, teeth, bells and hats
// built after that hung still in the air while the head turned away under them. Whoever stands in between: the bone counts
{ const a0 = Mesh.prototype.add; Mesh.prototype.add = function (m, x, b) { const n = this.nv; const r = a0.call(this, m, x, b); if (b !== undefined && this.nv > n && (this.s[n * 3] !== b || this.s[n * 3 + 2] !== 1)) for (let k = n; k < this.nv; k++) { this.s[k * 3] = this.s[k * 3 + 1] = b; this.s[k * 3 + 2] = 1; } return r; }; }
