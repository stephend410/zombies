// Hold your ground. It used to be a minute and a half inside a painted ring. Now it is a lockdown: iron comes down in every way out, the floor breaks open, and for five minutes they come from everywhere, faster and faster, with jaguars between them.
// The officer's side holds Lower Street, the Cartel Leader's side holds the whole hall of O Ninho, upstairs and down. Nobody can leave, so nobody can lose the ground: you live or you don't.
// The host decides who comes. Everybody closes and opens the iron themselves, from the step they are told, so there is nothing new to send.
SDK.hold = 300;
const LKD = { on: 0, t: 0, dy: 0, jag: 0, amm: 0, half: 0, was: null, q: 0,
  // in: is it inside. gates: [x0, z0, x1, z1] in squares, y: floors it closes, holes: where the floor breaks open [x, z, y]
  Z: {
    2: { in: (x, z) => x > -46.05 && x < -17.9 && z > -60.1 && z < -30.9, gates: [[-36, -31, -28, -30], [-22, -31, -17, -30], [-47, -42, -46, -40]], y: [5, 8.4], name: 'O Ninho',
      holes: [[-43, -57.3, 5], [-20.6, -57, 5], [-26.2, -44.4, 5], [-37.8, -44.4, 5], [-24.6, -36.4, 5], [-39.4, -36.4, 5], [-32, -49.4, 5], [-44, -49.5, 8.4], [-20, -49.5, 8.4], [-44, -36.6, 8.4], [-20, -36.6, 8.4]] },
    1: { in: (x, z) => x > 5.9 && x < 24.1 && z > 25.9 && z < 42.1, gates: [[5, 26, 6, 35], [5, 38, 6, 42], [23, 27, 24, 34]], y: [0], name: 'Lower Street',
      holes: [[8.6, 32.4, 0], [15.5, 28.5, 0], [21.2, 31.4, 0], [16.4, 40.2, 0], [11.4, 39.6, 0], [21.4, 36.6, 0]] } },
  z() { return this.Z[SD.side] || this.Z[2]; }, in(q) { return this.z().in(q.x, q.z); },
  cells(f) { for (const [a, b, c, d] of this.z().gates) for (let z = b; z < d; z++) for (let x = a; x < c; x++) { const k = World.ci(x + .5, z + .5); if (k >= 0) f(k); } },
  // the iron: the squares count as wall for everybody, on both floors, until it goes up again
  shut() { if (this.was) return; const w = this.was = new Map(); this.side = SD.side; this.cells(k => { w.set(k, World.block[k]); World.block[k] = 1; }); World.renav(); G.flows.clear(); },
  open() { if (!this.was) return; for (const [k, v] of this.was) World.block[k] = v; /* a door somebody bought in the meantime stays open */ DOORS.forEach((d, i) => { if (World.doorOpen[i]) for (let z = d.r[1]; z < d.r[3]; z++) for (let x = d.r[0]; x < d.r[2]; x++) World.block[World.ci(x + .5, z + .5)] = 0; }); this.was = null; World.renav(); G.flows.clear(); },
  spots() { return this.sp && this.sp.k === SD.side ? this.sp.L : (this.sp = { k: SD.side, L: this.z().holes.map(([x, z, y]) => ({ x, z, y0: World.H(x, z, y + .4), a: World.area[World.ci(x, z)], dx: 0, dz: 0, cut: 0, lk: 1 })) }).L; },
  start(late) { this.on = 1; this.t = 0; this.jag = 40; this.amm = 0; this.half = 0; this.shut(); this.pull(1); if (late) { this.dy = 1; return; } const p = SD.base(); this.dy = 0; Snd.play('boom2', p[0], p[2]); G.shake = Math.max(G.shake, .9); for (const s of this.spots()) for (let i = 0; i < 7; i++) G.dust(s.x + rnd(-.6, .6), s.y0, s.z + rnd(-.6, .6), 1.5);
    if (G.host) { G.zs = G.zs.filter(z => z.b && !z.crawl || this.in(z)); G.zs = G.zs.filter(z => this.in(z)); PACE.hush = 0; G.spawnT = 2.5; } },
  stop() { this.on = 0; this.open(); if (this.mus) { this.mus = 0; try { EG.mus(-1); } catch (e) { } G.bossMus = 0; } },
  // anybody who is not in there comes in
  pull(first) { const P = G.P; if (!P || P.dead || this.in(P)) return; const p = SD.base(), i = EG.slot(); this.put(p, i); if (first) Snd.play('egslam', p[0], p[2]); },
  put(p, i) { const a = i * 1.57 + .6; let q = [p[0] + Math.cos(a) * 1.3, p[2] + Math.sin(a) * 1.3]; if (!World.free(q[0], q[1], p[1], .35)) q = [p[0], p[2]]; EG.put(q[0], p[1], q[1], G.P.yaw); G.P.inv = Math.max(G.P.inv, 3); },
  // how hard it is by now, 0 to 1
  k() { return clamp(this.t / 210, 0, 1); },
  host(dt) { const A = [G.P, ...Net.others()].filter(q => !q.dead); if (!A.length || G.over) return; const n = 1 + Net.count(); SD.h -= dt; SD.o = 0; PACE.hush = 0; G.wait = 0; G.left = Math.max(G.left, 14 + 4 * n); G.spawnT = Math.min(G.spawnT, .7);
    if ((this.q -= dt) < 0) { this.q = 1; const ok = z => this.in(z) || z.st === 6 || z.st === 7; /* those still at a window are on their way in */ if (!G.zs.every(ok)) G.zs = G.zs.filter(ok); }
    // jaguars, a pack at a time
    if (this.t > this.jag && SD.h > 12) { const m = 2 + (n > 1 ? 1 : 0) + (this.t > 150 ? 1 : 0); let c = 0; for (let g = 0; g < 26 && c < m; g++) if (this.cat()) c++; this.jag = this.t + (c ? rnd(38, 50) - 10 * this.k() : 3); }
    // three boxes of ammo, so nobody stands there empty
    if (SD.h < SDK.hold * [.76, .50, .25, -1][this.amm]) { this.amm++; const p = SD.base(); G.mkDrop('ammo', p[0], p[2]); }
    if (SD.h <= 0) { SD.h = 0; const p = SD.base(); for (const q of [...G.zs]) G.applyHit(q, 1e9, -1, { k: 'boom' }); G.left = Math.min(G.left, Math.max(2, SD.lk || 2)); G.mkDrop('ammo', p[0], p[2]); SD.set(5); } },
  cat() { const T = G.targets().filter(q => !q.px && this.in(q)); if (!T.length || typeof JAG === 'undefined') return 0; const P = pick(T), s = JAG.spot(P, T, 5.5, 13); if (!s || !this.in({ x: s[0], z: s[1] })) return 0; const z = JAG.mk(s[0], s[1], s[2], Math.atan2(-(P.x - s[0]), -(P.z - s[1]))); z.tg = P.id; G.zs.push(z); Snd.play('jagroar', s[0], s[1]); return 1; },
  tick(dt) { const s4 = SD.s === 4 && EG.s === 3 && !G.over; if (s4 && !this.on) this.start(SD.t > 2); else if (!s4 && this.on) this.stop(); this.dy = damp(this.dy, this.on ? 1 : 0, this.on ? 11 : 2.2, dt); if (!this.on) return; const t0 = this.t; this.t += dt; if (t0 < .32 && this.t >= .32) { const p = this.z().gates[0]; Snd.play('egslam', (p[0] + p[2]) / 2, (p[1] + p[3]) / 2); G.shake = Math.max(G.shake, .5); }
    if (this.t > 1 && !this.mus) { this.mus = 1; G.bossMus = 1; try { Mus.need && Mus.need('boss'); } catch (e) { } } if (this.mus) EG.mus(SD.h < 75 ? 2 : SD.h < 190 ? 1 : 0);
    // halfway: whoever was out comes back
    if (!this.half && SD.h < SDK.hold / 2) { this.half = 1; if (G.P.dead) { EG.rise(); this.put(SD.base(), EG.slot()); } G.msg = { a: 'Halfway', b: Net.count() ? 'Everyone who was out is back. Keep going' : 'Two and a half minutes left', t: 4 }; } if ((this.pt = (this.pt || 0) - dt) < 0) { this.pt = .5; this.pull(); } } };
{ const h0 = SD.host, l0 = SD.list, s0 = SD.set, n0 = SD.near, k0 = SD.marks, f0 = SD.fresh, sp0 = G.spawn, m0 = G.maxFor, g0 = G.gapFor, t0 = G.gaitFor, st0 = G.start; Object.assign(SD, {
    host(dt) { if (this.s === 4) { if (this.nx > 0) this.nx = 0; LKD.host(dt); return; } h0.call(this, dt); },
    list() { const s = this.s, k = this.side; if (s === 3) return [[(k === 2 ? 'Go to the Cartel Leader\u2019s desk and hold O Ninho' : 'Go to the officer\u2019s shrine and hold his street') + '. Five minutes, and every way out shuts' + (this.w > G.round ? '. Next round' : ''), 0]]; if (s === 4) { const h = Math.ceil(this.h); return [['Stay alive. ' + (h / 60 | 0) + ':' + String(h % 60).padStart(2, '0') + ' left', 0]]; } return l0.call(this); },
    set(s, late) { const o = this.s; s0.call(this, s, late); if (s === 4 && o !== 4 && !late) G.msg = { a: 'Hold your ground', b: 'Every way out is shut. Stay alive for five minutes', t: 5 }; },
    near(look) { const r = n0.call(this, look); if (r && this.s === 3 && r[1] && r[1].act && /ring/.test(r[1].sub || '')) r[1].sub = 'Five minutes. Every way out shuts behind you'; return r; },
    marks() { return this.s === 4 ? [] : k0.call(this); },
    fresh() { f0.call(this); LKD.on = 0; LKD.was = null; LKD.dy = 0; LKD.sp = null; LKD.mus = 0; } });
  Object.assign(G, {
    start(...a) { LKD.open(); return st0.apply(this, a); },
    maxFor(r, n, t) { return LKD.on ? Math.min(G.capFor(n, r), Math.round(11 + LKD.k() * 9 + (n - 1) * 4 + Math.min(4, r / 6))) : m0.call(this, r, n, t); },
    gapFor(r) { return LKD.on ? Math.max(.20, .55 - LKD.k() * .30) / (1 + .18 * Net.count()) : g0.call(this, r); },
    gaitFor(r) { if (!LKD.on) return t0.call(this, r); const u = Math.random(); return u < .10 ? 0 : u < .60 - LKD.k() * .25 ? 1 : 2; },
    // out of every hole and window in there, on both floors, never right beside you
    spawn() { if (!LKD.on) return sp0.call(this); const A = [G.P, ...Net.others()].filter(q => !q.dead && LKD.in(q)); if (!A.length) return false; const W = World.spawns.filter(s => s.w !== undefined ? LKD.z().in(s.ix, s.iz) : LKD.z().in(s.x, s.z)), S = [...W, ...LKD.spots()], ds = s => { const x = s.w !== undefined ? s.ix : s.x, z = s.w !== undefined ? s.iz : s.z, y = s.lk ? s.y0 : World.H(x, z); return Math.min(...A.map(q => hypot(q.x - x, q.z - z) + Math.abs((q.y || 0) - y) * 1.5)); }; let L = []; for (const r of [6.5, 4.5, 3]) { L = S.filter(s => ds(s) > r && !(s.lu > this.t)); if (L.length > 1) break; } if (!L.length) return false;
      const s = pick(L), sv = World.spawns, tn = this.tooNear, id = this.zid; s.lu = this.t + .5; s.used = -99; World.spawns = [s]; this.tooNear = () => false; let ok; try { ok = sp0.call(this); } finally { World.spawns = sv; this.tooNear = tn; } if (ok && s.lk && this.zid !== id) { const z = this.zs[this.zs.length - 1]; if (z && z.id >= id) { z.y = s.y0; z.yaw = rnd(TAU); } } return ok; } });
  const tt = G.tick; G.tick = function (dt, ...a) { const r = tt.call(this, dt, ...a); if (this.mode === 'play' || Net.on) LKD.tick(dt); return r; }; }
// ---- the iron and the holes
{ const ld = View.load, q0 = View.quest; Object.assign(View, {
  *load(R, mk) { yield* ld.call(this, R, mk); const X = this.lkM = { g: {}, h: {} }, c = [.10, .085, .075], hot = [.75, .16, .05]; for (const k of [1, 2]) { const Z = LKD.Z[k]; X.g[k] = Z.gates.map(([a, b, c2, d]) => { const al = c2 - a > d - b, L = al ? c2 - a : d - b, cx = (a + c2) / 2, cz = (b + d) / 2, y0 = World.H(al ? cx : k === 1 && a < 10 ? a + .5 : a + .5, cz), H = 3.25, m = new Mesh(); for (let i = 0; i <= L * 4; i++) { const u = -L / 2 + i * .25; if (i < L * 4 + 1) m.rod([u, 0, 0], [u, H, 0], .030, c, MAT.rust, 6); m.spike(u, .02, 0, 0, -1, 0, .12, .035, c, MAT.rust); } for (const y of [.35, 1.35, 2.35, H - .05]) m.box(0, y, 0, L, .10, .09, c, MAT.rust, .01); for (let i = 0; i < L; i += 2) m.box(-L / 2 + i + 1, 1.35, -.06, .42, .30, .05, [.05, .045, .04], MAT.metal, .01); m.box(0, .02, 0, L, .05, .16, hot, 0, 0, .55); return { m: R.mesh(m), x: cx, z: cz, yaw: al ? 0 : Math.PI / 2, y: Z.y.length > 1 && al ? Z.y : [k === 2 ? 5 : y0], H }; });
      const h = new Mesh(); for (const [x, z, y] of Z.holes) { const f0 = World.H, Y = World.H(x, z, y + .4); try { World.H = (X2, Z2) => Math.abs(f0.call(World, X2, Z2, Y + .4) - Y) < .3 ? Y : -99; pitRubble(() => h, { x, z, dx: 0, dz: 0 }, 0); } finally { World.H = f0; } } X.h[k] = R.mesh(h); yield 'Closing the ways out'; } },
  quest(dt, t) { q0.call(this, dt, t); const X = this.lkM, R = this.R, e = this.cam.eye, k = LKD.on ? SD.side : LKD.side; if (!X || !k) return; if (LKD.on || SD.s > 4 && SD.side === k) { const h = LKD.Z[k].holes[0]; if (hypot(h[0] - e[0], h[1] - e[2]) < 90) R.draw(X.h[k], M.id()); } if (LKD.dy < .01) return; for (const g of X.g[k]) for (const y of g.y) { R.draw(g.m, M.trs(M.id(), g.x, y + (1 - LKD.dy) * (g.H + .2), g.z, g.yaw, 0, 0)); if (hypot(g.x - e[0], g.z - e[2]) < 26) R.light(g.x, y + 1, g.z, 5, .9 * LKD.dy, .18 * LKD.dy, .05 * LKD.dy); } } }); }
