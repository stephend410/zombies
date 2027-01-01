// The last part of The Macaw. Once the Forge runs, one of the dead comes up beside the statue with the Motor core inside him: red dust pours off him and he glows.
// He keeps to the square until somebody comes near or hurts him. Whoever puts him down, however he goes, the part lies where he fell, for the whole team. If he is ever lost, the next one has it.
const RDZ = { z: null, id: -1, t: 0, told: 0, wait: 3, hot: [1, .10, .04],
  fresh() { Object.assign(this, { z: null, id: -1, t: 0, told: 0, wait: 3, seen: 0 }); },
  need() { return !G.have.wp4 && !G.mp4 && !G.built.macaw; },
  ready() { return !!G.pow && (typeof FRG === 'undefined' ? G.upOpen() : FRG.live()); },
  calm() { return !(typeof JAG !== 'undefined' && JAG.s) && !(typeof ENF !== 'undefined' && ENF.s) && !(typeof EG !== 'undefined' && (EG.s === 8 || EG.s === 9)); },
  // a free place on the square, out of arm's reach of everybody
  place() { const T = [G.P, ...Net.others()].filter(q => q && !q.dead); let b = null, bd = -1; for (let k = 0; k < 40; k++) { const a = k * 2.4, r = 3.9 + (k % 5) * .7, x = FOUNT[0] + Math.sin(a) * r, z = FOUNT[1] + Math.cos(a) * r, y = World.H(x, z, 1.6); if (!World.free(x, z, y, .5) || !World.reach(x, z) || Math.abs(y - World.H(FOUNT[0] + 4.2, FOUNT[1], 1.6)) > .6) continue; const d = Math.min(12, ...T.map(q => hypot(q.x - x, q.z - z))); if (d > bd + .5) { bd = d; b = [x, z, y]; } } return b; },
  make() { const p = this.place(); if (!p) return; const [x, z, y] = p, hp = G.hpFor(G.round) * 4, q = { id: G.zid++, v: Math.random() * 3 | 0, b: 0, run: 0, x, z, y, yaw: rnd(TAU), hp, mhp: hp, spd: 1.05, cs: 0, st: 0, w: -1, dp: 2.1, lat: 0, tear: 1, t: 0, ph: rnd(TAU), sd: Math.random(), dx: 0, dz: 0, th: 0, stuck: 0, lx: x, lz: z, fl: 0, vx: 0, vz: 0, leg: 0, arm: 0, ad: [0, 0], crawl: 0, fcd: 3, rd: 1 }; G.zs.push(q); this.z = q; this.id = q.id % 1296; Net.ev('rise', [x.toFixed(1), z.toFixed(1), 0]); G.riseFx(x, z, 0); },
  host(dt) {
    if (this.z && !G.zs.includes(this.z)) { this.z = null; this.id = -1; this.wait = 6; }
    if (this.z || !this.need() || !this.ready() || !this.calm() || G.over || G.wait > 0 || !(G.left > 0 || G.zs.length)) return; if ((this.wait -= dt) > 0) return; this.wait = 6; this.make(); },
  // until he is woken he walks slowly round the statue
  idle(z, dt) { z.t += dt; z.fl = Math.max(0, (z.fl || 0) - dt * 6); if (z.st === 0) { if (z.t > 1.25) { z.st = 1; z.t = 0; } return; } if (z.st !== 1) { z.st = 1; }
    const dx = z.x - FOUNT[0], dz = z.z - FOUNT[1], d = hypot(dx, dz) || 1, k = clamp((d - 4.9) * .5, -.8, .8), ax = dz / d - dx / d * k, az = -dx / d - dz / d * k; z.cs = damp(z.cs, .75, 3, dt); z.yaw += clamp(angd(z.yaw, Math.atan2(-ax, -az)), -2.4 * dt, 2.4 * dt); const p = { x: z.x - Math.sin(z.yaw) * z.cs * dt, z: z.z - Math.cos(z.yaw) * z.cs * dt }; World.push(p, .4, z.y); z.x = p.x; z.z = p.z; z.y = World.H(z.x, z.z, z.y); z.dx = -Math.sin(z.yaw); z.dz = -Math.cos(z.yaw); z.lx = z.x; z.lz = z.z; z.stuck = 0;
    if (z.hp < z.mhp || [G.P, ...Net.others()].some(q => q && !q.dead && !q.down && hypot(q.x - z.x, q.z - z.z) < 9 && Math.abs(q.y - z.y) < 2 && World.clearLine(z.x, z.z, q.x, q.z))) { z.wk = 1; z.run = 1; z.spd = 3.3; z.t = 0; Snd.play('zattack', z.x, z.z); } },
  // ---- every device
  tick(dt) { this.t += dt; const z = this.z = G.host ? this.z : this.id >= 0 ? G.zs.find(q => q.id % 1296 === this.id && !q.b && !q.dying) || null : null; if (!z) { this.told = 0; return; } z.rd = 1;
    if (!this.told && this.need()) { this.told = 1; const s = this.seen; this.seen = 1; G.lights.push({ x: z.x, y: z.y + 1.2, z: z.z, r: 16, c: [4.5, .5, .2], t: 0, l: 1.6 }); Snd.play('reddust', z.x, z.z); G.msg = { a: 'Red dust in ' + YARD, b: s ? 'Another one has the last part for The Macaw. Shoot him' : 'One of them has the last part for The Macaw. Shoot him', t: 5.5 }; }
    if (Math.random() < dt * .22) Snd.play('redhum', z.x, z.z); },
  dust(z, n = 1) { for (let i = 0; i < n; i++) { const a = rnd(TAU), r = rnd(.05, .45), h = z.crawl ? .5 : 1.7; G.parts.push(Math.random() < .6 ? { k: 0, x: z.x + Math.cos(a) * r, y: z.y + rnd(.1, h), z: z.z + Math.sin(a) * r, s: rnd(.03, .10), gs: -.02, c: pick([[1, .10, .03], [1, .25, .06], [.9, .04, .05]]), a: .95, t: 0, l: rnd(.8, 1.7), vx: rnd(-.3, .3), vy: rnd(.35, 1.2), vz: rnd(-.3, .3), dr: .5 } : { k: 2, x: z.x + Math.cos(a) * r, y: z.y + rnd(.1, h), z: z.z + Math.sin(a) * r, s: rnd(.16, .32), gs: .55, c: [1.5, .13, .07], a: rnd(.16, .30), t: 0, l: rnd(.8, 1.5), vx: rnd(-.25, .25), vy: rnd(.15, .6), vz: rnd(-.25, .25), dr: .8 }); } },
  // he goes down: the part lies there. If that is a place nobody can get to, it lies by the statue
  fall(z) { this.dust(z, 46); G.lights.push({ x: z.x, y: z.y + 1, z: z.z, r: 15, c: [5.5, .7, .25], t: 0, l: .9 }); G.parts.push({ k: 4, x: z.x, y: z.y + .06, z: z.z, s: .3, gs: 9, c: [1, .16, .06], a: .7, t: 0, l: .5, vx: 0, vy: 0, vz: 0 }); Snd.play('redout', z.x, z.z); if (!G.host) return; let x = z.x, q = z.z, y = z.y; if (!(World.ci(x, q) >= 0 && World.reach(x, q) && World.free(x, q, World.H(x, q, y), .25)) || y > World.H(x, q, y) + .7) { const p = this.place() || [FOUNT[0] + 4.6, FOUNT[1], 1.5]; [x, q, y] = p; } this.z = null; this.id = -1; G.dropCore(x, q, 0, y + .3); },
};
{ const g = {}; for (const k of ['start', 'tick', 'hostTick', 'zTick', 'onKill', 'partWhere']) g[k] = G[k]; Object.assign(G, {
  start(...a) { RDZ.fresh(); return g.start.apply(this, a); },
  tick(dt) { g.tick.call(this, dt); RDZ.tick(dt); },
  hostTick(dt) { g.hostTick.call(this, dt); RDZ.host(dt); },
  zTick(dt) { const z = RDZ.z; if (!z || z.wk || z.dying || !this.zs.includes(z)) return g.zTick.call(this, dt); this.zs = this.zs.filter(q => q !== z); try { g.zTick.call(this, dt); } finally { this.zs.push(z); } if (!(this.wfx && this.wfx('disco'))) RDZ.idle(z, dt); },
  onKill(z, by, o) { const r = z.rd && !z.rdx; g.onKill.call(this, z, by, o); if (r) { z.rdx = 1; RDZ.fall(z); } },
  partWhere(id) { return PARTS[id].drop && !this.partOut(id) ? RDZ.z ? 'The red one in ' + YARD : RDZ.ready() ? 'Red dust in ' + YARD : 'Get the Forge running' : g.partWhere.call(this, id); },
});
  const p0 = Net.push, c0 = Net.recv; Object.assign(Net, {
    push(f) { const r = this.room; if (!r) return p0.call(this, f); this.room = { presence: s => { if (s.p && this.isHost && RDZ.z) s.rd = RDZ.id + 1; return r.presence(s); } }; try { p0.call(this, f); } finally { this.room = r; } },
    recv(id, s, by, now) { c0.call(this, id, s, by, now); if (s && id === this.hostId && !this.isHost) RDZ.id = Number.isFinite(s.rd) ? clamp(s.rd | 0, 0, 1296) - 1 : -1; } });
  // ---- the look: lit red from inside, dust and light that go where he goes
  const z0 = View.zombie; View.zombie = function (z, t, c, ...a) { if (!z.rd || c) return z0.call(this, z, t, c, ...a); const R = this.R, sk = R.skin, p = .055 + .02 * Math.sin(t * 5 + z.sd * 9); R.skin = (m, b, ti) => sk.call(R, m, b, [.95, .045, .02, p]); try { return z0.call(this, z, t, c, ...a); } finally { delete R.skin; } };
  const s0 = View.scene; View.scene = function (dt) { s0.call(this, dt); const z = RDZ.z, e = this.cam && this.cam.eye; if (!z || !e || G.mode === 'menu') return; const x = z.rx ?? z.x, q = z.rz ?? z.z, d = hypot(x - e[0], q - e[2]); if (d > 70) return; const f = 1 + .25 * Math.sin((this.t || 0) * 7) + .12 * Math.sin((this.t || 0) * 17); this.R.light(x, z.y + 1.1, q, 7, .75 * f, .06 * f, .02 * f); RDZ.acc = Math.min(4, (RDZ.acc || 0) + dt * (d < 25 ? 64 : 26)); while (RDZ.acc >= 1) { RDZ.acc--; RDZ.dust({ x, z: q, y: z.y, crawl: z.crawl }); } };
  // a mark over him that shows from anywhere on the hill
  const h0 = UI.hud; UI.hud = function (dt) { h0.call(this, dt); const z = RDZ.z, P = G.P; if (!z || !P || P.dead || this.menu || G.over || HU.intro || !(View.R && View.R.VP)) return; const V = View.R.VP, W = this.W, H = this.H, u = this.u, g = this.g, X = z.rx ?? z.x, Y = z.y + 2.35, Z = z.rz ?? z.z, d = Math.round(hypot(P.x - X, P.z - Z)); if (d < 6) return; const w = V[3] * X + V[7] * Y + V[11] * Z + V[15], a = V[0] * X + V[4] * Y + V[8] * Z + V[12], b = V[1] * X + V[5] * Y + V[9] * Z + V[13]; let sx = a / Math.abs(w || 1), sy = b / Math.abs(w || 1); if (w < 0) sy = -.8; const k = Math.max(1, Math.abs(sx) / .84, Math.abs(sy) / .70); sx /= k; sy /= k; const x = (sx * .5 + .5) * W, y = (.5 - sy * .5) * H; g.save(); g.globalAlpha = .9; const r = (9 + 1.5 * Math.sin(this.t * 5)) * u; this.circ(x, y, r, 'rgba(120,8,4,.75)', '#ff4a2a', 2.2 * u); this.tx('Macaw part', x, y - 20 * u, 15, INK, 'center', 1); this.tx(d + ' m', x, y + 24 * u, 14, '#ff8a6a', 'center', 1); g.restore(); };
}
if (typeof FX !== 'undefined') Object.assign(FX, {
  reddust(s, t, at) { const o = at(.95, .6); s.noise(o, t, 2.2, 240, .55, 'bandpass', 900, .8); s.tone(o, t, 1.9, 46, .9, 'sawtooth', 62); s.tone(o, t + .05, 1.7, 69, .35, 'sine', 93); for (let i = 0; i < 9; i++) s.tone(o, t + .2 + i * .17, .07, 1300 + (i * 397 % 900), .05, 'sine', 700); },
  redhum(s, t, at) { const o = at(.45, .3); s.tone(o, t, 1.5, 58, .55, 'triangle', 49); s.noise(o, t, 1.3, 400, .22, 'bandpass', 1100, 1); },
  redout(s, t, at) { const o = at(.95, .55); s.noise(o, t, .5, 1800, .7, 'lowpass', 160); s.tone(o, t, .9, 130, .8, 'sine', 38); for (const [k, f] of [[.10, 392], [.22, 523], [.34, 784]]) s.tone(o, t + k, .9, f, .16, 'sine', f); },
});
