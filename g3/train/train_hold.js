// What is new on this map: holding on to the side of the train, running after it, being left behind, the trip to town, and what the roof hits. All under your own hands: nothing here plays a scene.
// Every number that decides how it feels stands here and nowhere else.
const HOLD = {
  reach: .95, gap: .34, // how far from the wall it still catches you, how far your middle hangs off it
  go: 6.0, run: 9.0, climb: 4.6, quick: 14, // metres a second along the side, with the stick clicked in, up and down, and how fast your speed follows your hands
  low: FL + .45, high: RF - 1.12, top(z) { return CARS.some(c => c.open && z > c.z0 - .2 && z < c.z1 + .3) ? this.low + .30 : this.high; }, // where your feet can be: the low one looks in at the windows, the high one looks over the edge of the roof
  pull: 14, off: .42, // how hard the magnet pulls you to the wall, how long it leaves you alone after you let go
  // stretches of the side with nothing to hold on to: [from, to, which side (0: both)]
  no: [[-44.1, TEND.z + .3, 0]], shut(z, s) { return this.no.some(q => z > q[0] && z < q[1] && (!q[2] || q[2] === s)); }, stay(z, t, s) { for (const q of this.no) if (!q[2] || q[2] === s) { if (z >= q[1] && t < q[1]) return q[1]; if (z <= q[0] && t > q[0]) return q[0]; } return t; },
  // the part of a window you fit through: a tall thing that stands right behind it takes some of it away
  way(w) { if (w.way) return w.way; let a = w.z0 + .32, b = w.z1 - .32; for (const q of ISLES) if (q[4] > 1.2 && (w.s > 0 ? q[1] > TWD - .9 : q[0] < -TWD + .9) && q[2] < b + .36 && q[3] > a - .36) { if (q[2] - a > b - q[3]) b = Math.min(b, q[2] - .36); else a = Math.max(a, q[3] + .36); } return w.way = b > a ? [a, b] : [w.z0 + .32, w.z1 - .32]; },
  in: 3.4, out: 4.2, over: .42, // through a window, pushed off the wall, how far above the roof a leap takes you
};
// ---- the ladders: one on the end of every car beside the boards, one up to the roof of the cab, two over the front of the engine, one behind the crew car.
// x: where, z: the rungs, d: which way you hang off them along the train, y0 and y1: foot and top. You climb by walking into one; down, by stepping back off the roof at its rails
const LADS = [], LADR = { up: 3.7, down: 4.8, off: .60, w: .52, land: .62 };
{ const add = (x, z, d, y0 = FL, y1 = RF) => LADS.push({ x, z, d, y0, y1 }); for (const g of GAPS) if (g.length > 2) for (const s of [-1, 1]) { const e0 = s < 0 ? -TWD : g[3], e1 = s < 0 ? g[2] : TWD; if (e1 - e0 < 1) continue; const x = (e0 + e1) / 2 + s * .35; if (g[0] !== -22) add(x, g[0] + .20, 1); if (g[1] !== 55) add(x, g[1] - .20, -1); }
  for (const s of [-1, 1]) { add(s * 3.75, -46.80, 1); add(s * 1.45, -65.42, -1, 2.05, 5.70); } }
const CATCH = { keep: 6.5, fade: 2.6, idle: 1.3, beside: 3.2, extra: 1.6, lost: 24 }; // seconds a sprint keeps up with the train, how it fades after that, how fast you fall back when you don't sprint, how near the train the extra step counts and how big it is, how far behind the last car you are left behind
const Train = {
  v: 22, want: 22, s: 0, t: 0, // how fast the land goes by, where on the loop, clock
  strays: new Map(),
  // the town: braking runs it in from the front so that the train stands exactly in it. Leaving: twelve seconds after somebody pulls the cord, and slowly at first
  stop() { if (this.st) return; this.st = 1; World.tz = -(this.v * this.v) / (2 * BRAKE.slow) - 1; }, leave() { if (this.st !== 2 || this.lv) return; this.lv = BRAKE.warn; Snd.play('van', G.P.x, G.P.z); G.msg = { a: 'All aboard', b: 'Leaving in ' + BRAKE.warn + ' seconds', t: 4 }; Net.ev('tleave', 1); },
  town(dt) { if (this.st === 1) { const d = -World.tz; this.v = Math.max(.25, Math.min(this.v, Math.sqrt(Math.max(0, 2 * BRAKE.slow * (d - .02))))); World.tz += this.v * dt; if (World.tz >= -.02) { World.tz = 0; this.v = 0; this.st = 2; this.tt = 0; World.setTown(1); } return 1; }
    if (this.st === 2) { this.v = 0; this.tt += dt; if (this.lv) { this.lv -= dt; if (this.lv <= 0) { this.lv = 0; this.st = 3; World.setTown(0); } } return 1; }
    if (this.st === 3) { this.v = Math.min(22, this.v + BRAKE.go * dt * (this.v < 6 ? .45 : 1)); World.tz += this.v * dt; this.want = 22; if (World.tz > 200) { World.tz = 999; this.st = 0; } return 1; } },
  tick(dt) { this.t += dt; if (!this.town(dt)) this.v = damp(this.v, this.want, .8, dt); this.s += this.v * dt; const T = this.tun; if (T) { T.t += dt; if (T.t >= 0) { const z0 = T.z; T.z += this.v * dt; this.face(z0, T.z); if (T.z > TZ1 + 4) this.tun = null; } } },
  // a tunnel: the whistle first, then its mouth comes over the roof from the engine backwards, as fast as the land goes by
  tun: null, whistle(s = 5) { this.tun = { t: -s, z: NOSE }; Snd.play('van', G.P.x, G.P.z); G.msg = { a: 'Tunnel', b: 'Get off the roof', t: s }; Net.ev('ttun', s); },
  face(z0, z1) { const P = G.P; if (!P.dead && P.x < 55 && P.y > RF - .5 && P.z >= z0 - .3 && P.z < z1 + .3 && !(P.thr > 0)) G.offRoof();
    if (G.host) for (const z of [...G.zs]) if (!z.sc && z.x < 55 && z.y > RF - .5 && z.z >= z0 - .3 && z.z < z1 + .3) G.applyHit(z, 1e9, -1, { k: 'horn', dir: [Math.sign(z.x) || 1, .4] }); },
};
const side = z => HW(z) + WL; // how far out the wall is here
{ const l0 = G.legs, u0 = G.unstick, s0 = G.start, d0 = G.goDown, sp0 = G.spawn, zt0 = G.zTick, tk0 = G.tick;
  Object.assign(G, {
    start() { s0.call(this); Object.assign(this.P, { hang: null, holdOff: 0, carry: 1, wind: CATCH.keep, stray: 0 }); Object.assign(Train, { v: 22, want: 22, s: 0, t: 0, st: 0, lv: 0, tt: 0, tun: null }); World.tz = 999; },
    tick(dt) { Train.tick(dt); tk0.call(this, dt); },
    legs(dt, g) { const P = this.P, was = P.gnd && P.y > RF - .1 && !In.p.jump && !(P.sl > 0) && this.roofEdge(P); P.holdOff = Math.max(0, (P.holdOff || 0) - dt); if (P.thr > 0) { P.thr -= dt; if (Math.abs(P.x) < side(P.z) + 1 || P.y > FL) { P.vx = P.thS * KNOCK.out; P.vz = damp(P.vz, 5, 4, dt); } if (P.gnd && P.y < 1) P.thr = 0; } if (P.lad) { if (!P.down && !P.dead) return this.ladTick(dt); P.lad = null; } if (P.hang && !P.down) return this.holdTick(dt); P.hang = null; if (this.ladGrab(dt)) return; l0.call(this, dt, g); this.boilTick(dt); if (P.leap) this.leapTick(dt); if (was && !P.gnd && P.vy <= 0 && Math.abs(P.x) > side(P.z) && Math.abs(P.x) < side(P.z) + 1.5 && !In.d.slide && !P.down && !(P.thr > 0)) this.hold(Math.sign(P.x)); else this.grab(); if (P.x < 55) this.ground(dt); },
    offRoof() { const P = this.P, s = Math.sign(P.x) || 1; P.hang = P.leap = null; P.thr = 1.6; P.thS = s; P.vy = 4.6; P.gnd = false; P.holdOff = 1.0; P.sl = 0; P.sprint = P.prone = P.crouch = false; this.hurt(KNOCK.hurt, P.x, P.z - 2, undefined, 1); this.shake = .8; },
    unstick(dt) { const P = this.P; if (P.hang || P.lad || P.y < FL - .3 && P.x < 55) { P.stk = 0; return; } u0.call(this, dt); },
    goDown() { const P = this.P; if (P.hang) { this.letGo(0); } d0.call(this); },
    // in the air, off the side, and not holding the crouch button: the train catches you
    roofEdge(P) { return P.x < 55 && Math.abs(P.x) > HW(P.z) - .6 && P.z > TZ0 && P.z < TZ1; },
    hold(s) { const P = this.P; P.hang = { s, t: 0, v: P.vz, run: (P.sprint || this.t - (P.runT ?? -9) < .8) && Math.abs(P.vz) > 3 ? 1 : 0 }; P.vx = 0; P.vy = 0; P.sl = 0; P.sprint = false; P.crouch = false; Snd.play('land', null, null, .7); if (typeof Feel !== 'undefined') Feel.rum(.35, .25, 90); this.oneHand(); },
    grab() { const P = this.P; if (P.gnd || P.down || P.dead || P.vlt || P.holdOff > 0 || P.leap || P.thr > 0 || In.d.slide) return; const s = Math.sign(P.x), d = Math.abs(P.x) - side(P.z); if (d < .1 || d > HOLD.reach || P.z < TZ0 + .3 || P.z > TZ1 - .3 || P.y > HOLD.high + .55 || P.y < .12 || World.town && s > 0 && Train.v < 1 || HOLD.shut(P.z, s)) return; this.hold(s); },
    // only guns you can hold in one hand work out here. With a big one in your hands you draw the small one
    oneHand() { const P = this.P, ok = w => w && ONEH.has(w.id); if (ok(P.guns[P.cur])) return; const i = P.guns.findIndex(ok); if (i >= 0 && i !== P.cur) { P.hangBack = P.cur; P.next = i; P.sw = .25; P.rl = 0; } },
    holdTick(dt) {
      const P = this.P, h = P.hang, d = In.d, p = In.p, m = hypot(In.mx, In.my), c = Math.cos(P.yaw), n = Math.sin(P.yaw), wx = In.mx * c + In.my * n, wz = -In.mx * n + In.my * c, into = -h.s * wx, y0 = P.y; h.t += dt; P.crouch = false; P.sl = 0; P.gnd = false; P.cr = damp(P.cr, 0, 13, dt);
      if (p.sprint) h.run = 1; if (Math.abs(wz) < .4) h.run = 0; P.sprint = false;
      // along the side: how far you push is how fast you go
      h.v = damp(h.v, wz * (h.run || d.sprint ? HOLD.run : HOLD.go) * (P.drag ?? 1), HOLD.quick, dt); P.drag = undefined; if (!m && Math.abs(h.v) < .05) h.v = 0; P.vz = h.v; P.vx = 0; const z1 = HOLD.stay(P.z, clamp(P.z + h.v * dt, TZ0 + .35, TZ1 - .35), h.s); if (z1 !== P.z + h.v * dt) h.v = 0; P.z = z1;
      // towards the train: in at a window when you hang beside one, up when there is wall. Away from it: down
      let w = inWin(h.s, P.z, .31); const porch = GAPS.some(g => P.z > g[0] + .32 && P.z < g[1] - .32) || CARS.some(c => c.open && c.z0 < P.z && P.z < c.z1) && this.openAt(h.s, P.z);
      // something heavy stands behind a part of this window: your hands take you past it. And from up high you swing down into it
      if (w && into > .35) { const f = HOLD.way(w), z = clamp(P.z, f[0], f[1]); if (Math.abs(z - P.z) > .02) { P.z += clamp(z - P.z, -7 * dt, 7 * dt); if (Math.abs(z - P.z) > .05) { h.v = 0; this.after(P, y0, dt); return; } } if (P.y >= HOLD.low + .5) { P.y = Math.max(HOLD.low + .4, P.y - 11 * dt); h.v *= .9; if (P.y >= HOLD.low + .5) { this.after(P, y0, dt); return; } } }
      if (into > .35 && h.t > .18 && P.y < HOLD.low + .5 && (w || porch)) { P.hang = null; P.holdOff = .55; P.y = Math.max(P.y, FL + .42); P.vx = -h.s * HOLD.in; P.vz = h.v * .4; P.vy = 0; P.x = h.s * (side(P.z) + .30); P.inn = .35; return this.after(P, y0, dt); }
      const top = HOLD.top(P.z); /* beside the flat car there is nothing to hold up there */ let want = P.y; if (Math.abs(into) > .3) want = P.y + into * HOLD.climb * dt; else if (P.y < HOLD.low) want = P.y + HOLD.climb * dt; P.y = P.y > top ? Math.max(top, P.y - 6.5 * dt) : clamp(want, Math.min(P.y, HOLD.low), top); if (P.y < HOLD.low && into <= 0) P.y = Math.min(HOLD.low, P.y + HOLD.climb * dt); P.vy = 0;
      P.x = damp(P.x, h.s * (side(P.z) + HOLD.gap), HOLD.pull, dt); P.wind = CATCH.keep; P.carry = 1;
      if (p.slide) { p.slide = 0; this.letGo(0); } else if (p.jump) { p.jump = 0; if (into < -.5) { this.letGo(1); P.vy = LEGS.jump; P.vx = h.s * HOLD.out; } else { this.letGo(1); P.leap = { s: h.s, t: 0 }; if (h.run && Math.abs(h.v) > 4) { P.sprint = true; P.runT = this.t; } P.vy = Math.sqrt(2 * this.grav * Math.max(.3, RF + HOLD.over - P.y)); P.vz = h.v; } Snd.play('jump'); }
      this.after(P, y0, dt); },
    // ---- ladders ----
    ladOpen(L) { if (L.y1 !== RF || typeof JUNK === 'undefined') return true; const z = L.z - L.d * LADR.land; return z < JUNK.end() - .3 && !JUNK.at(L.x, z); }, // a pile on the roof, or a car nobody has bought, shuts the ladder under it
    ladGrab(dt) { const P = this.P; P.ladT = Math.max(0, (P.ladT || 0) - dt); if (P.down || P.dead || P.vlt || P.leap || P.thr > 0 || P.ladT > 0 || P.x > 20 || In.d.slide || P.sl > 0) return 0; const m = hypot(In.mx, In.my); if (m < .35) return 0; const wz = -In.mx * Math.sin(P.yaw) + In.my * Math.cos(P.yaw);
      for (const L of LADS) { const q = P.z - L.z, a = Math.abs(P.x - L.x); if (a > LADR.w || Math.abs(q) > 1.1) continue; const on = P.y < L.y1 - .35 && P.y > L.y0 - .4, top = Math.abs(P.y - L.y1) < .35;
        if (on && q * L.d > 0 && q * L.d < 1.0 && wz * L.d < -.55 * m && Math.cos(P.yaw) * L.d > -.3) { if (!this.ladOpen(L)) { if (!(this.ladS > this.t)) { this.ladS = this.t + 3; this.msg = { a: 'Blocked', b: 'The junk up there is in the way', t: 2 }; } return 0; } this.ladOn(L, 0); return 1; }
        if (top && P.gnd && !P.sprint && q * L.d < .1 && q * L.d > -.60 && wz * L.d > .55 * m && m < .98 * (In.mode === 'pad' ? 1 : 2)) { this.ladOn(L, 1); return 1; } } return 0; },
    ladOn(L, dn) { const P = this.P; P.lad = { L, t: 0, dn, a: 0 }; if (dn) P.y = L.y1 - .25; P.vx = P.vy = P.vz = 0; P.sprint = P.crouch = P.prone = false; P.sl = 0; P.gnd = false; P.rl = 0; P.shU = 0; if (typeof GRIP !== 'undefined') GRIP.clank(1); },
    ladTick(dt) { const P = this.P, l = P.lad, L = l.L, d = In.d, p = In.p, wz = -In.mx * Math.sin(P.yaw) + In.my * Math.cos(P.yaw), y0 = P.y; l.t += dt; P.vx = P.vz = P.vy = 0; P.gnd = false; P.cr = damp(P.cr, 0, 13, dt); P.wind = CATCH.keep; P.carry = 1;
      if (l.top !== undefined) { l.top += dt / .20; const u = smooth(0, 1, l.top); P.y = lerp(L.y1 - .30, L.y1 + .02, Math.min(1, u * 1.6)); P.z = lerp(L.z + L.d * LADR.off, L.z - L.d * LADR.land, u); if (l.top >= 1) { P.lad = null; P.ladT = .35; P.y = World.H(P.x, P.z, L.y1 + .3); P.gnd = true; P.vz = -L.d * 3; } return this.after(P, y0, dt); }
      P.x = damp(P.x, L.x, 14, dt); P.z = damp(P.z, L.z + L.d * LADR.off, 16, dt); const up = -wz * L.d, v = Math.abs(up) > .2 ? up > 0 ? up * LADR.up : up * LADR.down : 0; P.y += v * dt; l.a += v * dt;
      if (p.jump) { p.jump = 0; P.lad = null; P.ladT = .45; P.vz = L.d * 3.2; P.vy = 3.6; Snd.play('jump'); } else if (p.slide) { p.slide = 0; P.lad = null; P.ladT = .6; } else if (P.y >= L.y1 - .30) { if (this.ladOpen(L)) l.top = 0; else P.y = L.y1 - .30; } else if (P.y <= L.y0) { P.y = L.y0; if (v < 0) { P.lad = null; P.ladT = .3; P.gnd = true; P.z = L.z + L.d * (LADR.off + .12); } }
      this.after(P, y0, dt); },
    // the barrel is hot: a run over the top is free, a stay is not
    boilTick(dt) { const P = this.P, on = P.gnd && P.y > 5 && World.barY(P.x, P.z) > 0 && P.x < 20 && !P.down && !P.dead; P.boil = on ? (P.boil || 0) + dt : Math.max(0, (P.boil || 0) - dt * 2); if (!on) return; if (P.boil > 14 && !P.boilW) { P.boilW = 1; this.msg = { a: 'Hot boiler', b: 'Keep moving or get cooked', t: 2.5 }; } if (P.boil < 1) P.boilW = 0; if (P.boil > 18) { P.boil -= .5; this.hurt(12, P.x, P.z + 1); Snd.play('steam', P.x, P.z); } },
    openAt(s, z) { return !TBX.some(b => b.k === 'low' && b.x0 * s > 0 && b.x1 - b.x0 < .5 && z > b.z0 - .3 && z < b.z1 + .3 && Math.sign(b.x0 + b.x1) === s); },
    after(P, y0, dt) { P.stp = damp(P.stp || 0, 0, 12, dt); if (P.eye !== P.eyeW) P.eyeB = P.eye; P.eyeB = damp(P.eyeB ?? 1.62, 1.62 - P.cr * .62, 16, dt); P.eye = P.eyeW = P.eyeB; P.stk = 0; },
    letGo(k) { const P = this.P; P.hang = null; P.holdOff = k ? HOLD.off : .8; P.gnd = false; },
    // up from the side: once your feet are over the edge you come in over the roof, and your stick steers as in any jump
    leapTick(dt) { const P = this.P, l = P.leap; l.t += dt; if (P.y > RF - .04 && Math.abs(P.x) < side(P.z) - .10) l.over = 1; /* over the edge: from here on nothing pulls you back out, not even above the open roof stairs */ if (P.gnd || l.t > 1.1) { P.leap = null; return; } if (P.y > RF - .04 && Math.abs(P.x) > HW(P.z) - .45) P.vx = -l.s * Math.max(2.8, Math.abs(P.vx)); else if (P.y < RF - .04 && !l.over) { P.x = l.s * (side(P.z) + .305); P.vx = 0; }
      const g = GAPS.find(g => P.z > g[0] - .35 && P.z < g[1] + .35); if (g && g[0] > -23 && g[0] < 60 && P.y < RF + .1) { const mid = g[1] === 55 ? 99 : g[0] === -22 ? -99 : (g[0] + g[1]) / 2, d = Math.abs(P.vz) > 1.5 ? Math.sign(P.vz) : Math.sign(P.z - mid) || 1; P.vz = d * Math.max(4.4, Math.abs(P.vz)); } }, // between two cars there is no roof: you come up onto the nearer one
    // ---- on the ground beside a moving train. You keep its speed for as long as you sprint after it ----
    ground(dt) {
      const P = this.P, on = World.town && P.x > side(P.z), low = (on ? P.y < FL + 1.2 : P.y < FL - .25) && !(Math.abs(P.x) <= side(P.z) && P.z < TZ1 && P.z > TZ0); if (!low) { if (P.gnd) { P.carry = 1; P.wind = CATCH.keep; } return; } if (P.dead) return;
      if (Train.v > 1 && P.z < TZ0 && P.z > NOSE - 4 && Math.abs(P.x) < side(P.z) + .5) { const s = Math.sign(P.x) || 1; P.x = s * Math.min(side(P.z) + .5, Math.abs(P.x) + 11 * dt); if (P.vx * s < 0) P.vx = 0; }
      if (Train.v > 1 && !on && P.z < TZ1 && P.z > TZ0) { const o = side(P.z + .8) + .34, x = Math.abs(P.x); if (x < o) P.x = (Math.sign(P.x) || 1) * Math.min(o, x + 5 * dt); } /* the corner of the wide open car does not hold you either */
      const c = Math.cos(P.yaw), n = Math.sin(P.yaw), wz = -In.mx * n + In.my * c, run = P.sprint && wz < -.4 && !P.down; const ahead = P.z < TZ0 + 6; if (ahead) P.carry = Math.max(0, P.carry - dt); else if (P.gnd) { if (run) { P.wind -= dt; P.carry = P.wind > 0 ? Math.min(1, P.carry + dt * 1.5) : Math.max(0, P.carry - dt / CATCH.fade); } else P.carry = Math.max(0, P.carry - dt / CATCH.idle); }
      if (World.town && Train.st !== 3 && P.x > 0) { P.carry = 1; P.wind = CATCH.keep; } const near = Math.abs(P.x) - side(P.z) < CATCH.beside && P.z > TZ0 && P.z < TZ1 + 12; P.z += (Train.v * (1 - P.carry) - (run && near && P.wind > 0 ? CATCH.extra : 0)) * dt; if (P.z > TZ1 + CATCH.lost && P.x < 55) this.leftBehind(); },
    // the train is gone. You stand at the halt until it comes round, then it goes past you and you run for it again
    leftBehind() { const P = this.P; P.stray = this.t; P.x = HALT.x + 5.5 * (Math.sign(P.x) || 1); P.z = HALT.z; P.y = 0; P.vx = P.vz = P.vy = 0; P.good = null; this.msg = { a: 'Left behind', b: 'It comes round again. Hold on until then', t: 4 }; },
    strayTick(dt) { const P = this.P; if (!P.stray || P.x < 55 || P.dead) return; const w = this.t - P.stray; if (w > STRAY.wait - 9) Train.want = STRAY.slow; if (w > STRAY.wait) { P.stray = 0; P.x = clamp(P.x - HALT.x, -9, 9); if (Math.abs(P.x) < TWD + 1.2) P.x = (Math.sign(P.x) || 1) * (TWD + 1.2); P.z = NOSE - 10; P.y = 0; P.carry = 0; P.wind = CATCH.keep; P.good = null; } },
    spawn() { const all = World.spawns; World.spawns = all.filter(s => !s.town || Train.st === 2); const r = sp0.call(this); World.spawns = all; if (r) { const z = this.zs[this.zs.length - 1], s = World.spawns.find(s => s.used === this.t); if (z && s && s.up) { z.y = s.z < TZ0 ? World.engY(s.x, s.z) : RF; } } return r; },
    // the dead that go over the edge are gone with the wind, and come back in somewhere else
    zTick(dt) { zt0.call(this, dt); for (const z of this.zs) if (z.x < 55 && (z.y < FL - .4 || World.town && z.x > side(z.z)) && z.st !== 0 && Train.st !== 2) { z.z += Train.v * dt; z.offT = (z.offT || 0) + dt; if (z.offT > 1.2) this.sendOff(z, false); } if (this.zs.some(z => z.gone)) this.zs = this.zs.filter(z => !z.gone); },
  });
  const pt = G.playerTick; G.playerTick = function (dt) { pt.call(this, dt); this.strayTick(dt); if (!this.P.stray && Train.want < 20 && this.P.x < 55 && (this.P.gnd && this.P.y > 1 || this.P.hang)) Train.want = 22; };
}
G.nearLock = G.lockRay = () => { };
// ---- a slide towards the back of a moving train goes further: the more it goes that way and the faster she runs, the more. Towards the engine, across, on the ground and in town it is the slide of every map
const REAR = { more: .42 }; { const g0 = G.slideGo; G.slideGo = function (lg, slip) { g0.call(this, lg, slip); const P = this.P, l = hypot(P.vx, P.vz) || 1, k = P.x < 20 && World.onTrain(P.x, P.z) && P.y > FL - .1 ? clamp(Train.v / 22, 0, 1) * clamp(P.vz / l, 0, 1) : 0; if (k < .15) return; const f = 1 + REAR.more * k; P.slV *= f; P.slE *= f; if (P.slA) { P.vx *= f; P.vz *= f; } }; }
const KNOCK = { hurt: 40, out: 8.5 }; // what the tunnel's mouth costs you, and how fast it throws you off
{ const h0 = Net.handle; Net.handle = function (q, k, d) { if (k === 'ttun') { if (this.playing && +d > 0 && +d < 20) { Train.tun = { t: -d, z: NOSE }; G.msg = { a: 'Tunnel', b: 'Get off the roof', t: +d }; } return; } h0.call(this, q, k, d); }; }
PPL.out.push(() => [Math.round(Train.s), +Train.v.toFixed(1), Train.st | 0, +World.tz.toFixed(1), +(Train.lv || 0).toFixed(1)]); PPL.late.push(s => { if (Number.isFinite(s[1]) && Number.isFinite(s[2])) { if (Math.abs(s[1] - Train.s) > 12) Train.s = s[1]; else Train.s += (s[1] - Train.s) * .1; Train.want = Train.v = clamp(s[2], 0, 40); const st = s[3] | 0; if (st !== (Train.st | 0)) { Train.st = st; World.tz = +s[4]; Train.lv = +s[5] || 0; World.setTown(st === 2 ? 1 : 0); if (!st) World.tz = 999; } else if (st && Math.abs(World.tz - s[4]) > 1.5) World.tz = +s[4]; } });
const BRAKE = { slow: 2.6, go: 2.0, warn: 12 }; // metres a second lost and won every second, and how long the whistle blows before it goes
const STRAY = { wait: 45, slow: 9 }, ONEH = { has: id => id === "rivet" || TG.ids.includes(id) && !(TG.long && TG.long.has(id)) };
