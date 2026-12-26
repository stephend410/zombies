// No safe corners. Wherever you can stand, they can get at you.
// 1 the way to you leads to the nearest square on YOUR floor that has a clear line to you, not to the nearest one on the map (that could be a street behind the wall, five metres down)
// 2 something low in between (a counter, a barrier, the nose of a car) and they can't come closer: they lean over it and grab as far as an arm goes
// 3 too far for an arm: they climb over it, a few at a time
// Only those who stood there for half a second without getting nearer do any of this, and never through a wall
const RCH = {
  R: 2.35, GO: 5.5, UP: 2.5, MAX: 4, TOP: 2,
  // is there air between here and any part of you? Low things in between don't count
  air(x, y, z, P) { const d = hypot(P.x - x, P.z - z) || 1e-3; for (const h of [1.1, .5, 1.6]) { const dy = P.y + h - y, l = hypot(d, dy); if (World.ray(x, y, z, (P.x - x) / l, dy / l, (P.z - z) / l, l).t > l - .3) return true; } return false; },
  eye(z) { return z.y + (z.crawl ? .5 : 1.45); },
  near(z, P) { return hypot(P.x - z.x, P.z - z.z) < (z.crawl ? 2 : this.R) && Math.abs(P.y - z.y) < (z.crawl ? 1.6 : this.UP); },
  // the square they walk to when yours is taken up by a thing
  foot(x, z, y) {
    const W = World, s = W.node(x, z, y); if (s < 0 || s >= W.N || !(W.solidCell(s) || W.obs[s])) return null; const h = y === undefined ? W.H(x, z) : y, i0 = s % GX, j0 = s / GX | 0, L = [];
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const a = i0 + i, c = j0 + j; if (a < 0 || c < 0 || a >= GX || c >= GZ) continue; const k = c * GX + a; if (W.solidCell(k) || W.obs[k] || h - W.gh[k] > 2.2 || W.gh[k] - h > 1) continue; const X = a + OX + .5, Z = c + OZ + .5; L.push([(X - x) ** 2 + (Z - z) ** 2, X, Z, W.gh[k]]); }
    L.sort((a, b) => a[0] - b[0]); const P = { x, y: h, z }; for (const q of L.slice(0, 14)) if (this.air(q[1], q[3] + 1.45, q[2], P)) return q; return L[0] || null;
  },
  // the things near a spot, from a list by squares of two metres, drawn up again every few seconds (some of them are gates)
  box(x, z) { const n = performance.now(); if (!this.bx || n - this.bxT > 4000 || this.bxN !== World.solids.length) { this.bx = new Map(); this.bxT = n; this.bxN = World.solids.length; for (const o of World.solids) { const r = (o.t === 'c' ? o.r : o.t === 's' ? o.hl + o.r : hypot(o.hx, o.hz)) + .25; if (!(r < 30)) continue; for (let i = Math.floor((o.x - r) / 2); i <= Math.floor((o.x + r) / 2); i++) for (let j = Math.floor((o.z - r) / 2); j <= Math.floor((o.z + r) / 2); j++) { const k = i * 1000 + j; let L = this.bx.get(k); if (!L) this.bx.set(k, L = []); L.push(o); } } } return this.bx.get(Math.floor(x / 2) * 1000 + Math.floor(z / 2)) || []; },
  // how high whatever low thing is under this spot; -1 when something tall or a wall is in the way
  over(x, z, y) { const W = World, k = W.ci(x, z); if (W.solidCell(k)) return -1; const g = W.H(x, z, y); let t = g; for (const o of this.box(x, z)) { if (W.oD(o, x, z)[0] > .22) continue; const b = W.H(o.x, o.z); if (Math.abs(b - g) > 1.2) continue; if (o.h > this.TOP) return -1; t = Math.max(t, b + o.h); } return t; },
  way(z, P) { const d = hypot(P.x - z.x, P.z - z.z), n = Math.ceil(d / .25); let h = z.y, any = 0; for (let i = 1; i < n; i++) { const t = this.over(lerp(z.x, P.x, i / n), lerp(z.z, P.z, i / n), h); if (t < -.5 || Math.abs(t - h) > 2.05) return false; if (t > World.H(z.x, z.z, z.y) + .3) any = 1; h = t; } return any; },
  // no way over from where he stands: another place close by where there is one
  side(z, P) { const W = World, i0 = Math.floor(P.x - OX), j0 = Math.floor(P.z - OZ); let b = null, m = 7; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const X = i0 + i + OX + .5, Z = j0 + j + OZ + .5, k = W.ci(X, Z); if (k < 0 || !W.nav[k] || Math.abs(W.H(X, Z, z.y) - z.y) > .8) continue; const l = hypot(X - z.x, Z - z.z) + Math.random(); if (l < .6 || l > m || !W.clearLine(z.x, z.z, X, Z, z.y, W.H(X, Z, z.y))) continue; if (!this.way({ x: X, z: Z, y: W.H(X, Z, z.y) }, P)) continue; m = l; b = [X, Z]; } return b; },
  hit(z, P) { return hypot(P.x - z.x, P.z - z.z) < this.R && this.air(z.x, this.eye(z), z.z, P); },
  tick(dt) {
    if (typeof EG === 'object' && EG.s >= 7 && EG.s !== 8) return; /* the boss has his own ground */ const T = G.targets(); for (const z of G.zs) {
      if (z.enf || z.dog || z.eb || z.dying || z.clb || z.st !== 1 && z.st !== 2) { z.rcA = 0; continue; } const P = T.find(q => q.id === z.tg); if (!P || hypot(P.x - z.x, P.z - z.z) > this.GO || Math.abs(P.y - z.y) > this.UP) { z.rcT = z.rcA = 0; z.rcG = null; continue; }
      const dx = P.x - z.x, dz = P.z - z.z, d = hypot(dx, dz), e = Math.abs(angd(z.yaw, Math.atan2(-dx, -dz)));
      if (z.st === 2) { if (z.rcA && z.hitd) { z.rcA = 0; const r = z.b ? 1.75 : z.crawl ? 1.15 : 1.35, had = d < r + (P.top ? .75 : .5) && Math.abs(P.y - z.y) < (P.top ? 2 : 1.3) && e < 1.75; if (!had && e < 1.2 && this.hit(z, P)) G.strike(P, z); } continue; }
      // nearer than ever before? Then he is still coming
      // On another level it is his path that counts: a stair can lead him away from you before it leads him to you
      if (Math.abs(P.y - z.y) > .7 && z.pd < 6e4) { if (!(z.rcQ > 0) || z.pd < z.rcP - 1 || z.pd > z.rcP + 60) { z.rcQ = 1e-6; z.rcP = z.pd; } else z.rcQ += dt; if (z.rcQ < clamp(2 / (z.spd || 1), .8, 2.4)) { z.rcT = 0; z.rcG = null; continue; } } else z.rcQ = 0;
      if (!(z.rcT > 0) || d < z.rcD - .12) { z.rcT = 1e-6; z.rcD = d; } else z.rcT += dt; if (z.rcT < .55) continue; if (!(z.rcS > G.t) || z.rcS - G.t > 1) { z.rcS = G.t + .16 + Math.random() * .06; z.rcV = this.air(z.x, this.eye(z), z.z, P); } const see = z.rcV;
      // his path ends at the edge of the square the thing stands on. The last steps he takes by feel, right up against it
      if (z.rcG) { const G2 = z.rcG, l = hypot(G2[0] - z.x, G2[1] - z.z); if (l < .4 || (z.rcL -= dt) < 0) { z.rcG = null; z.rcT = 1.2; } else { z.gx = (G2[0] - z.x) / l; z.gz = (G2[1] - z.z) / l; z.th = .2; continue; } } else if (see && d > 1.2) { z.gx = dx / d; z.gz = dz / d; z.th = .2; }
      if (see && this.near(z, P)) { if (!(z.ac > 0) && e < .9) { z.st = 2; z.t = 0; z.hitd = 0; z.rcA = 1; z.rcT = .2; Snd.play('zattack', z.x, z.z); } }
      else if (z.rcT > 1.1 && !z.b && !z.crawl && G.zs.filter(q => q.clb).length < this.MAX) { if (this.way(z, P)) { z.clb = 1; z.st = 1; } else { z.rcT = .6 - Math.random() * .2; if (G.t < (this.sdT || 0) && this.sdT - G.t < 1) continue; this.sdT = G.t + .12; const q = this.side(z, P); if (q) { z.rcG = q; z.rcL = 3.5; } } }
    }
  },
  // over the thing, hands first: up its side, across, and down on you
  climb(z, dt, T) {
    const P = T.find(q => q.id === z.tg), W = World; z.t += dt; z.fl = Math.max(0, z.fl - dt * 6); z.ac = Math.max(0, (z.ac || 0) - dt); const off = () => { z.clb = 0; z.rcT = 0; z.stuck = 0; z.lx = z.x; z.lz = z.z; }; if (!P || z.st !== 1 && z.st !== 2) return off();
    const dx = P.x - z.x, dz = P.z - z.z, d = hypot(dx, dz) || 1e-3, face = Math.atan2(-dx, -dz), S = G.swingOf(z); z.yaw += clamp(angd(z.yaw, face), -6 * dt, 6 * dt); z.pd = d * 10; if (d > this.GO + 2 || Math.abs(P.y - z.y) > this.UP + 1) return off();
    if (z.st === 2) { if (z.t > S[0] && !z.hitd) { z.hitd = 1; Snd.play('swing', z.x, z.z); if (this.hit(z, P)) G.strike(P, z); } if (z.t > S[1]) { z.st = 1; z.t = 0; z.ac = rnd(S[2], S[3]); } } else if (z.ac <= 0 && d < 1.9 && Math.abs(P.y - z.y) < 1.7 && this.hit(z, P)) { z.st = 2; z.t = 0; z.hitd = 0; Snd.play('zattack', z.x, z.z); }
    const ux = dx / d, uz = dz / d, here = Math.max(this.over(z.x, z.z, z.y), W.H(z.x, z.z, z.y)), next = this.over(z.x + ux * .45, z.z + uz * .45, z.y), up = Math.max(here, next); if (next < -.5) return off();
    z.y += clamp(up - z.y, -5 * dt, 1.9 * dt); const v = d > 1.05 && z.y > up - .35 ? 1.5 : 0; z.cs = damp(z.cs, Math.max(v, .9), 6, dt); let sx = 0, sz = 0; for (const o of G.zs) if (o !== z && o.st) { const ex = z.x - o.x, ez = z.z - o.z, q = hypot(ex, ez); if (q < .62 && q > 1e-3) { sx += ex / q * (.62 - q) * 3; sz += ez / q * (.62 - q) * 3; } }
    const p = { x: z.x + (ux * v + sx) * dt, z: z.z + (uz * v + sz) * dt }; W.push(p, .24, z.y + .4); z.x = p.x; z.z = p.z; z.dx = ux; z.dz = uz;
    // down on open ground again: from here on he walks
    const k = W.node(z.x, z.z, z.y); if (W.nav[k] && here - W.H(z.x, z.z, z.y) < .1 && next - here < .3) { z.clN = (z.clN || 0) + dt; if (z.clN > .3) { z.clN = 0; off(); } } else z.clN = 0;
  },
};
{ const z0 = G.zTick, f0 = World.flow; World.flow = function (x, z, out, y) { const q = RCH.foot(x, z, y); return q ? f0.call(this, q[1], q[2], out, q[3]) : f0.call(this, x, z, out, y); }; World.flow.raw = f0.raw;
  G.zTick = function (dt, ...a) { if (this.wfx && this.wfx('disco')) { for (const z of this.zs) z.clb = 0; return z0.call(this, dt, ...a); } const C = this.zs.filter(z => z.clb && !z.dying); let r; if (!C.length) r = z0.call(this, dt, ...a); else { const S = new Set(C); this.zs = this.zs.filter(z => !S.has(z)); try { r = z0.call(this, dt, ...a); } finally { this.zs = this.zs.concat(C.filter(z => !z.dying && !z.gone)); } const T = this.targets(), slow = this.wfx && this.wfx('taffy') ? .5 : 1; for (const z of C) if (!z.dying) RCH.climb(z, dt * slow, T); } RCH.tick(dt); return r; }; }
