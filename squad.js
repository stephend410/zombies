// The officer's squad. Once his badge, his radio, the photo and the calls are found, his dead squad gets up: from then on, until he is free, many of the dead wear what is left of a uniform, and a few more of them come.
// And the moment he gets his things back: a flash cut, a second long, of the man he was.
const SQD = {
  part: .62, more: 1.18, T: 1.15, t: 9, tilt: 0, at: null, was: 0,
  on() { return EG.s === 4 || EG.s === 5 || EG.s === 6 && EG.t < 40; },
  // who wears it: decided once, when it is first seen, from its own number, so every screen agrees
  is(z) { if (z.b || z.dog || z.eb || z.enf || z.id === undefined) return 0; return z.pol ??= this.on() && hash2(z.id % 1296, 17, 5) < this.part ? 1 : 0; },
  mark() { for (const z of G.zs) this.is(z); },
  // ---- the cut ----
  live() { return this.t < this.T; },
  start() { const r = EG.r, H = 1.72; let b = 0, bd = -1; for (let i = 0; i < 12; i++) { const a = r.yaw + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * TAU / 12, d = World.ray(r.x, r.y + 1.5, r.z, -Math.sin(a), 0, -Math.cos(a), 2.4).t; if (d > bd + .3) { bd = d; b = a; } } this.at = [r.x, r.y, r.z, b, Math.min(1.22, bd - .25), H]; this.t = 0; G.P.inv = Math.max(G.P.inv || 0, this.T + .7); Snd.play('sqflash'); },
  see() { return this.live() && this.t > .07 && this.t < this.T - .06; }, burnt() { return this.t > .50 && this.t < .60; },
  cam(c) { const [x, y, z, a, d, H] = this.at, k = this.t / this.T, D = (this.t < .5 ? 1.10 : .92) * d - k * .06, s = Math.sin(a), q = Math.cos(a), sd = this.t < .5 ? .16 : -.10, X = x - s * D + q * sd, Z = z - q * D - s * sd; c.eye = [X, y + H + (this.t < .5 ? -.02 : .02), Z]; c.yaw = Math.atan2(-(x - X), -(z - Z)); c.pitch = this.t < .5 ? .03 : -.02; c.roll = this.t < .5 ? .035 : -.02; c.fov = .78; },
};
{ const s0 = G.start, t0 = G.tick, b0 = G.beginRound, h0 = G.hurt, st0 = EG.step, c0 = View.gameCam, v0 = View.viewGun, m0 = View.egMan, l0 = View.load, z0 = View.zombie, y0 = View.body, i0 = ZD.tint, d0 = UI.hud;
  Object.assign(G, {
    start() { SQD.t = 9; SQD.at = null; s0.call(this); },
    tick(dt) { if (SQD.t < 9) SQD.t += dt; t0.call(this, dt); SQD.mark(); },
    beginRound(r) { b0.call(this, r); if (EG.s === 4 && !(typeof JAG !== 'undefined' && JAG.s) && !ENF.s) this.left = Math.ceil(this.left * SQD.more); },
    hurt(...a) { if (SQD.live()) return; return h0.apply(this, a); },
  });
  EG.step = function (s, late) { const o = this.s; st0.call(this, s, late); if (late || o === s || this.s !== s) return;
    if (s === 4 && o === 3) { if (G.host && G.round && G.wait <= 0 && !ENF.s && !(typeof JAG !== 'undefined' && JAG.s)) { G.left += 5 + 2 * (1 + Net.count()); G.spawnT = Math.min(G.spawnT, .8); } G.later(6.2, () => { if (EG.s === 4) G.msg = { a: 'His squad is up', b: 'The dead police of the Block are coming', t: 4 }; }); }
    void o; }; /* the flash of the man he was is gone: he hated it */
  // ---- the picture ----
  View.load = function* (R, mk) { yield* l0.call(this, R, mk); SQD.cap = R.mesh(sqCap()); SQD.vest = R.mesh(sqVest()); };
  View.gameCam = function (dt, asp) { const r = c0.call(this, dt, asp); if (SQD.see() && SQD.at && this.cam) SQD.cam(this.cam); return r; };
  View.viewGun = function (...a) { if (SQD.see()) return; return v0.apply(this, a); };
  View.egMan = function (r, dt, t) { if (!SQD.see()) return m0.call(this, r, dt, t); const E = this.eg, A = this.rest(), [x, y, z, a, , ] = SQD.at, b = SQD.burnt(), k = SQD.t; A[2][0] = b ? -.30 : .06 - k * .05; A[2][1] = b ? .25 : k < .5 ? .10 : -.05; A[1][0] = -.03; A[3][2] = -.08; A[5][2] = .08; pose(E.mz, M.trs(M.id(), x, y, z, a, 0, 0, 1.12), A); this.R.skin(b ? this.boss : E.free || this.boss, E.mz, b ? [.16, .06, .03, .30] : [1.10, 1.0, .90, 0]);
    const s = Math.sin(a), c = Math.cos(a), L = (f, u, w, p, ...q) => this.R.light(x - s * f + c * w, y + u, z - c * f - s * w, p, ...q); if (b) L(.9, 1.2, 0, 4, 2.6, .7, .15); else { L(1.1, 2.1, -.8, 5, 1.7, 1.35, .95); L(.8, 1.5, .9, 4, .5, .5, .55); } };
  ZD.tint = function (z, fl) { const q = i0.call(this, z, fl); if (z.pol !== 1) return q; const far = z.dq === 2; return [far ? .10 : .34, far ? .17 : .46, far ? .42 : .92, q[3]]; };
  let on = null, bones = null; View.body = function (...a) { const b = y0.apply(this, a); if (on) bones = b; return b; };
  View.zombie = function (z, t, corpse) { if (SQD.see() && SQD.at && hypot(z.x - SQD.at[0], z.z - SQD.at[2]) < 3.4) return; if (z.pol === undefined && !corpse && G.mode !== 'menu') SQD.is(z); if (z.pol !== 1) return z0.call(this, z, t, corpse); if (z.pfv === undefined) { z.pfv = 1; z.fv = 4; } on = z; bones = null; try { z0.call(this, z, t, corpse); } finally { on = null; } const b = bones; if (!b || z.dq === 2 || z.nohead) return; this.R.draw(SQD.cap, b[2]); if (z.dq === 0 || z.dq === undefined) this.R.draw(SQD.vest, b[1]); };
  // white, him, burning, him again closer, white. Two soft flashes and no more
  UI.hud = function (dt) { if (!SQD.live()) { d0.call(this, dt); return; } const g = this.g, W = this.W, H = this.H, t = SQD.t, T = SQD.T, w = Math.max(1 - smooth(0, .16, t), smooth(T - .20, T - .06, t) * (1 - smooth(T - .04, T, t)) * .8, SQD.burnt() ? 0 : .16 * (1 - Math.min(1, Math.abs(t - .62) / .06))); if (!SQD.see()) d0.call(this, dt); g.save(); if (SQD.see()) { const q = g.createRadialGradient(W / 2, H * .46, H * .22, W / 2, H * .46, H * .80); q.addColorStop(0, 'rgba(20,8,0,0)'); q.addColorStop(1, SQD.burnt() ? 'rgba(40,6,0,.92)' : 'rgba(24,14,4,.90)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, H * .09); g.fillRect(0, H * .91, W, H * .09); } if (w > .01) { g.fillStyle = 'rgba(255,246,228,' + (w * .85).toFixed(3) + ')'; g.fillRect(0, 0, W, H); } g.restore(); };
}
// what is left of the uniform, made around the bones of a standing body: a peaked cap and the harness over the shirt. No real force wears either of them
function sqCap() { const m = new Mesh(), N = [.030, .040, .075], K = [.012, .012, .015], G_ = [.50, .38, .12]; m.lathe(0, 1.732, .012, [[.098, 0], [.100, .030], [.128, .058], [.126, .074], [.060, .090], [0, .092]], 20, N, MAT.cloth); m.lathe(0, 1.728, .012, [[.0995, 0], [.1015, .026]], 20, K, MAT.gloss); const q = new Mesh(); q.box(0, 1.728, -.098, .150, .010, .070, K, MAT.gloss, .004); m.add(q, null); m.cyl(0, 1.772, -.108, .020, .008, G_, MAT.metal, 'z', 8); return m; }
function sqVest() { const m = new Mesh(), K = [.020, .022, .028], G_ = [.46, .34, .12]; for (const s of [-1, 1]) m.box(s * .085, 1.30, -.128, .040, .22, .014, K, MAT.cloth, .004); m.box(0, 1.19, -.130, .25, .050, .016, K, MAT.cloth, .004); m.box(-.072, 1.215, -.146, .062, .075, .026, K, MAT.cloth, .006); m.box(.075, 1.215, -.146, .062, .075, .026, K, MAT.cloth, .006); m.cyl(.084, 1.355, -.137, .019, .007, G_, MAT.metal, 'z', 6); return m; }
Object.assign(FX, { sqflash(s, t, at) { const o = at(.55, .5); s.noise(o, t, .10, 5200, .8, 'highpass'); s.tone(o, t, 1.1, 196, .30, 'sine', 196, .02); s.tone(o, t, 1.1, 294, .22, 'sine', 294, .04); s.noise(o, t + .50, .16, 700, .9, 'bandpass', 300, 1.5); s.tone(o, t + .02, .9, 60, .8, 'sine', 38); s.noise(o, t + .95, .20, 4200, .5, 'highpass'); } });
