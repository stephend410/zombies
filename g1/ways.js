// The red room upstairs in O Ninho used to have one way up for the dead, the stairs, so one player on the landing could hold it for ever.
// Now they come three ways: up the front of the house from the square and the terrace, hand over hand, and in through the arches; along the bar from the big house; and up the stairs as before.
// The host decides who goes which way and moves them. How a climber looks follows from where he is, so everybody sees the same without a word more on the line.
const WAYS = {
  U: NST.F, G: NST.F + .98,
  // [the foot of the climb x, z, how high it stands, where he comes down inside x, z, a rail to get over, the pillar he goes up by]
  C: [[-8.4, -7.52, 1.5, -7.6, -8.9, 1, -8.4], [-10.9, -7.52, 1.5, -10.9, -9.0, 1, -11.5], [-13.6, -7.52, 1.5, -13.5, -8.9, 1, -14.65], [-16.6, -7.45, 5, -16.6, -8.9, 0, -16.6]],
  // where he hangs at a height: up the stone, over to the pillar, close against it, and out again under the lip of the balcony
  hang(c, y) { return c[2] > 3 ? [c[0], c[1]] : [lerp(c[0], c[6], smooth(3.2, 5.4, y)), c[1] - .36 * smooth(5.9, 6.4, y) * (1 - smooth(7.0, 7.5, y))]; },
  HALL: [-19, -18.5, NST.F], P: [.28, .26], V: [2.0, 2.9],
  room(q) { return q.y > this.U - .8 && q.x > NST.X0 && q.x < NST.X1 && q.z > NST.Z0 - .2 && q.z < NST.Z1 - .1; },
  fit(z) { return !z.b && !z.enf && !z.dog && !z.eb && !z.crawl && !z.dying && !z.clb && !z.px && z.arm !== 3; },
  // the way to the foot of each climb, and the way to the bar with the stairs left out. They only change when a door opens
  // one map a frame, so nobody feels it. Until all five are there they come by the stairs, or by the old maps
  fields() {
    const W = World, key = W.doorOpen.join('') + (LKD.on ? 'l' : ''); if (this.F && this.F.key === key) return this.F; let F = this.N; if (!F || F.key !== key) F = this.N = { key, c: [], h: null, t: -1 }; if (F.t === G.t) return this.F; F.t = G.t; const d = new Uint16Array(GX * GZ * 2), fl = W.flow.raw || W.flow;
    if (F.c.length < this.C.length) { const c = this.C[F.c.length]; fl.call(W, c[0], c[1], d, c[2]); F.c.push(d); return this.F; }
    const S = NST.S, sv = []; for (let z = S[1]; z < S[3]; z++) for (let x = S[0]; x < S[2]; x++) for (const k of [W.ci(x + .5, z + .5), W.ci(x + .5, z + .5) + W.N]) { sv.push([k, W.nav[k]]); W.nav[k] = 0; } try { fl.call(W, this.HALL[0], this.HALL[1], F.h = d, this.HALL[2]); } finally { for (const [k, v] of sv) W.nav[k] = v; } this.N = null; return this.F = F;
  },
  best(k, F) { let b = -1, m = 65535; F.c.forEach((d, i) => { const e = d[k] + Math.random() * 40 + 30 * G.zs.filter(q => q.wy === 'c' && q.wyi === i).length; if (d[k] < 65535 && e < m) { m = e; b = i; } }); return b; },
  // he is after somebody up there: which way does he take?
  choose(z, P) {
    z.wyD = 1; z.wy = 0; const W = World, k = W.node(z.x, z.z, z.y); if (k < 0) return; const F = this.fields(); if (!F) { z.wyD = 0; return; } const n = G.flowTo(P.id, P.x, P.z, P.y)[k], i = this.best(k, F), c = i < 0 ? 65535 : F.c[i][k] + 100, h = F.h[k];
    const w = [n < 65535 ? 1.4 : 0, c < 6e4 && c < n * 1.3 + 100 ? 1 : 0, h < 6e4 && h < n * 1.5 + 150 ? .8 : 0], s = w[0] + w[1] + w[2]; let u = Math.random() * s; if (!s || (u -= w[0]) < 0) return; if ((u -= w[1]) < 0) { z.wy = 'c'; z.wyi = i; } else z.wy = 'h'; z.wyT = 0;
  },
  // one step of a walk by a field, the same way they walk to you
  lead(z, f) { const W = World; let c = W.node(z.x, z.z, z.y), ax = 0, az = 0; for (let s = 0; s < 9 && c >= 0; s++) { const m = W.step(c, f); if (m < 0) break; const k = m % W.N, x = k % GX + OX + .5, y = (k / GX | 0) + OZ + .5; if (s > 0 && !W.clearLine(z.x, z.z, x, y, z.y, W.nh(m))) break; c = m; ax = x - z.x; az = y - z.z; } const l = hypot(ax, az); if (l > .01) { z.gx = ax / l; z.gz = az / l; } },
  tick(dt) {
    const T = G.targets(), up = T.some(q => this.room(q)); if (!up) { for (const z of G.zs) if (z.wyD) z.wyD = z.wy = 0; return; } const F = this.fields(); if (!F) return;
    for (const z of G.zs) {
      if (z.wcl || z.st !== 1 || z.tg === undefined || z.tg === null) continue; if (!this.fit(z)) { z.wy = 0; continue; } const P = T.find(q => q.id === z.tg); if (!P || !this.room(P) || this.room(z)) { z.wyD = z.wy = 0; continue; } if (!z.wyD) this.choose(z, P); if (!z.wy) continue;
      const k = World.node(z.x, z.z, z.y), f = z.wy === 'c' ? F.c[z.wyi] : F.h, d = k < 0 ? 65535 : f[k]; z.wyT += dt; z.wyB = d === 65535 ? (z.wyB || 0) + dt : 0; if (z.wyB > 2.5 || z.wyT > 45) { z.wy = z.wyB = 0; continue; } if (hypot(P.x - z.x, P.z - z.z) < 2 && Math.abs(P.y - z.y) < 1.2) { z.wy = 0; continue; } z.bpT = 0; z.far = 0;
      if (z.wy === 'h') { if (d < 25) { z.wy = 0; continue; } }
      else { const c = this.C[z.wyi], ex = c[0] - z.x, ez = c[1] - z.z, e = hypot(ex, ez); if (e < 1.5) { z.gx = ex / (e || 1); z.gz = ez / (e || 1); z.th = .2; z.stuck = 0; if (e < .75 && Math.abs(z.y - World.H(c[0], c[1], c[2] + .4)) < .7) { if (G.zs.some(q => q.wcl && q.wcl.i === z.wyi && (q.wcl.k ? 0 : q.y - z.y < 2.1))) continue; z.wcl = { i: z.wyi, k: 0, s: 0 }; z.dx = 0; z.dz = -1; this.snd(z); } continue; } }
      this.lead(z, f); z.th = .2;
    }
  },
  snd(z) { Snd.play('climb', z.x, z.z); if (Net.on) Net.ev('snd', ['climb', +z.x.toFixed(1), +z.z.toFixed(1)]); },
  climb(z, dt) {
    const w = z.wcl, c = this.C[w.i], top = this.U + (c[5] ? .30 : -.55); z.t += dt; z.fl = Math.max(0, z.fl - dt * 6); z.ac = Math.max(0, (z.ac || 0) - dt); z.stuck = 0; z.yaw += clamp(angd(z.yaw, 0), -7 * dt, 7 * dt);
    if (z.st !== 1 || z.crawl || z.arm === 3) { z.wcl = null; z.wy = 0; z.vy = -.5; return; } // knocked off: down he goes
    if (!w.k) { const v = lerp(this.V[0], this.V[1], z.run ? 1 : 0) * (.35 + 1.3 * Math.abs(Math.sin(z.y * 2.1 + z.sd * 3))); const h = this.hang(c, z.y); z.x = damp(z.x, h[0], 7, dt); z.z = damp(z.z, h[1], 7, dt); z.y += v * dt; z.cs = v; if (z.y >= top) { w.k = 1e-4; w.x = z.x; w.z = z.z; w.y = z.y; this.snd(z); } return; }
    w.k = Math.min(1, w.k + dt / (z.run ? .75 : 1.05)); const k = w.k, m = smooth(.25, 1, k); z.x = lerp(w.x, c[3], m); z.z = lerp(w.z, c[4], m); z.y = k < .5 ? lerp(w.y, this.U + (c[5] ? .85 : .05), smooth(0, .5, k)) : lerp(this.U + (c[5] ? .85 : .05), this.U, smooth(.55, 1, k)); z.cs = 1;
    if (k >= 1) { z.wcl = null; z.wy = 0; z.y = this.U; z.lx = z.x; z.lz = z.z; z.dx = 0; z.dz = -1; z.th = 0; z.cs = .5; Snd.play('land', z.x, z.z); }
  },
  // is he on the wall, and how far over the edge? Told from where he is
  on(z) { if (z.z > -7 || z.z < -8.95 || z.y < 1.7) return -1; for (const c of this.C) { const h = this.hang(c, z.y); if (Math.abs(z.x - lerp(h[0], c[3], z.y < this.U ? 0 : clamp((c[1] - z.z) / (c[1] - c[4]), 0, 1))) > .55) continue; if (z.y < this.U + .02 || z.z > c[1] - .12) { if (Math.abs(z.z - h[1]) < .4 && z.y > World.H(c[0], c[1], c[2] + .4) + .22) return 0; } else if (z.y > this.U + .04 && z.y < this.U + 1.2) return smooth(c[1], c[4], z.z); } return -1; },
  pose(z, t, A) {
    const k = z.st === 1 && !z.crawl ? this.on(z) : -1; z.wyp = damp(z.wyp || 0, k < 0 ? 0 : 1, 12, 1 / 60); if (z.wyp < .02) return; const m = z.wyp, L = (i, j, v) => { A[i][j] = lerp(A[i][j], v, m); }, s = Math.sin(z.y * 4.2 + z.sd * 6), o = clamp(k, 0, 1);
    // hand over hand up the wall, then a knee over the rail and down on the other side
    L(3, 0, lerp(2.45 + s * .55, 1.0, o)); L(4, 0, lerp(.55 - s * .45, .5, o)); L(5, 0, lerp(2.45 - s * .55, 1.2, o)); L(6, 0, lerp(.55 + s * .45, .4, o)); L(3, 2, -.16); L(5, 2, .16);
    L(7, 0, lerp(.95 - s * .65, 1.5 * (1 - o), o)); L(8, 0, lerp(-1.45 + s * .55, -1.6 * (1 - o), o)); L(9, 0, lerp(.95 + s * .65, .9 * (1 - o), o)); L(10, 0, lerp(-1.45 - s * .55, -1.7 * (1 - o), o)); L(7, 2, -.22); L(9, 2, .22);
    L(1, 0, lerp(.02, -.7 * Math.sin(o * Math.PI), o)); L(1, 2, s * .16); L(2, 0, .42); L(0, 2, -s * .10); L(0, 1, 0);
  },
};
{ const z0 = G.zTick, s0 = G.spawn, c0 = FOE.creep; Object.assign(G, {
    zTick(dt, ...a) { const C = this.zs.filter(z => z.wcl && !z.dying), dance = this.wfx && this.wfx('disco'); let r; if (!C.length) r = z0.call(this, dt, ...a); else { const S = new Set(C); this.zs = this.zs.filter(z => !S.has(z)); try { r = z0.call(this, dt, ...a); } finally { this.zs = this.zs.concat(C); } const slow = this.wfx && this.wfx('taffy') ? .5 : 1; if (!dance) for (const z of C) if (!z.dying) WAYS.climb(z, dt * slow); } if (!dance && !LKD.on && !(typeof EG === 'object' && EG.s >= 7)) WAYS.tick(dt); return r; },
    // somebody is up there: one in four starts near the front of the house, one in four on the side of the bar, the rest choose as they come
    spawn(...a) {
      if (LKD.on || typeof EG === 'object' && EG.s >= 7 || this.brutes > 0 && this.left < 8 + this.brutes * 3) return s0.apply(this, a); const T = this.targets(), P = T.length ? pick(T) : null; if (!P || !WAYS.room(P)) return s0.apply(this, a); const u = Math.random(), k = u < WAYS.P[0] ? 'c' : u < WAYS.P[0] + WAYS.P[1] ? 'h' : 0; if (!k) return s0.apply(this, a);
      const F = WAYS.fields(); if (!F) return s0.apply(this, a); const W = World, sv = W.spawns, D = []; for (const s of sv) { const n = s.w !== undefined, c = W.ci(n ? s.ix : s.x, n ? s.iz : s.z), d = k === 'h' ? F.h[c] : Math.min(...F.c.map(f => f[c])); if (d < 65535) D.push([d, s]); } if (!D.length) return s0.apply(this, a); D.sort((p, q) => p[0] - q[0]); const L = D.filter(q => q[0] < D[0][0] + 260).slice(0, 7).map(q => q[1]), id = this.zid; let ok; W.spawns = L; try { ok = s0.apply(this, a); } finally { W.spawns = sv; }
      if (!ok) return s0.apply(this, a); const z = this.zs[this.zs.length - 1]; if (z && z.id >= id && WAYS.fit(z)) { const c = W.ci(z.w >= 0 && W.wins[z.w] ? W.wins[z.w].x - W.wins[z.w].a * .8 : z.x, z.w >= 0 && W.wins[z.w] ? W.wins[z.w].z - W.wins[z.w].b * .8 : z.z); z.wyD = 1; z.wy = k; z.wyT = 0; if (k === 'c') { z.wyi = WAYS.best(c, F); if (z.wyi < 0) z.wy = 0; } } return ok;
    } });
  FOE.creep = function (z, t, A, ...a) { if (c0) c0.call(this, z, t, A, ...a); if (WAYS.on(z) >= 0 || z.wyp > .02) WAYS.pose(z, t, A); }; }
