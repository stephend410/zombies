// The west wall of his office. The cellar's packing room lies right behind it, seven metres down, and its squares made that stretch of wall open ground:
// you could run through it and fall, and so could the dead. From up here it is a wall again, for people, for the dead and for bullets. The way down beside it (z -42 to -40) stays as it is.
const OWL = { x: -46, a: -38, b: -29.8, e: -31, up: 4, d: .34 }; // d: the gun case stands that much proud of the wall, and nobody's eyes belong inside it
{ const { x: X, a: A, b: B, up: U, d: D } = OWL, inW = z => z > A && z < B, p0 = World.push, d0 = World.dropC, v0 = G.vaultTo;
  World.push = function (p, r, y, rail) { p0.call(this, p, r, y, rail); if (y > U && p.x < X + r + D && p.x > -60 && inW(p.z)) { p.x = X + r + D; p0.call(this, p, r, y, rail); if (p.x < X + r + D && inW(p.z)) p.x = X + r + D; } };
  World.dropC = function (hi, lo) { const N = this.N, a = hi % N, b = lo % N, xa = a % GX + OX + .5, xb = b % GX + OX + .5; if ((xa - X) * (xb - X) < 0 && Math.abs(xa - xb) < 2 && this.nh(hi) > U !== this.nh(lo) > U && inW((a / GX | 0) + OZ + .5)) return 1e6; return d0 ? d0.call(this, hi, lo) : 24; };
  HQL.push(['x', X, A + .3, OWL.e - .3, U, 14.3]);
  G.vaultTo = function () { const v = v0.call(this); return v && v.y0 > U && (v.x1 < X + .3 && inW(v.z1)) ? null : v; }; }
