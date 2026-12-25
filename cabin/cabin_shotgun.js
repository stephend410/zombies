// The Snowball Launcher as a pump shotgun. One pull throws a wide spray of packed snow: up close it freezes the dead solid and they burst to pieces, farther out it only makes them slow and cold.
// Its own file: loads after cabin_guns.js and cabin_dig.js and changes no line of theirs. How it is found, built, owned, filled and made stronger stays as it is in cabin_dig.js. Leave this file out and the hopping ball is back.
const SGN = {
  // [as built, Blizzard]. n: balls in a pull, a: how wide (half, in radians), near: metres that freeze and break, far: metres that chill, k: how many it breaks at most, slow: what is left of their speed, l: seconds, part: what a pull takes off the ones farther out (of a zombie's health this round)
  L: [{ n: 14, a: .20, near: 6.2, far: 15, k: 6, slow: .42, l: 3.6, part: .42, big: .045 }, { n: 20, a: .25, near: 8.2, far: 19, k: 10, slow: .30, l: 5.5, part: .70, big: .07 }],
  PUMP: [.17, .30, .40, .54], ice: .30, Q: [], n: 0, // pump: seconds after the shot when the sleeve starts back, is back, starts forward, is home
  pump(t) { const [a, b, c, d] = this.PUMP; return t < a || t > d ? 0 : smooth(a, b, t) * (1 - smooth(c, d, t)); },
  cold: z => z.sgT > G.t && !z.dying,
  chill(z, up) { const L = this.L[up ? 1 : 0]; z.sgT = Math.max(z.sgT || 0, G.t + L.l); z.sgK = Math.min(z.sgK || 1, L.slow); z.giB = Math.max(z.giB || 0, z.sgT); },
  // who a pull reaches: nearest first, [zombie, metres, how much of the spray it took 0 to 1]
  aim(e, yaw, pit, up) { const L = this.L[up], D = G.dir(yaw, pit), out = []; for (const z of G.zs) { if (z.dying || z.st === 0 && z.t < .5) continue; const y = z.y + (z.crawl ? .35 : 1.05), dx = z.x - e[0], dy = y - e[1], dz = z.z - e[2], d = hypot(dx, dz); if (d > L.far || Math.abs(dy) > 5) continue; const r = z.b ? .75 : .45, off = d < .01 ? 0 : Math.max(0, Math.acos(clamp((dx * D[0] + dy * D[1] + dz * D[2]) / Math.hypot(dx, dy, dz), -1, 1)) - Math.atan2(r + (z.crawl ? 0 : .35), Math.max(.6, d))), lim = d < 1.6 ? .75 : L.a; if (off > lim || World.wallLine(e[0], e[2], z.x, z.z, e[1] - .2, 0, 0)) continue; out.push([z, d, clamp(1.15 - off / lim * .6, .4, 1)]); } return out.sort((a, b) => a[1] - b[1]); },
  // my own pull of the trigger. Everybody else only sees it
  shoot(yaw, pit, up) { const e = G.eyeP(), L = this.L[up], hp = G.hpFor(Math.max(1, G.round)), T = this.aim(e, yaw, pit, up), sl = []; let k = 0, i = 0; this.last = { n: T.length, frozen: 0, slowed: 0 };
    for (const [z, d, w] of T) { const l = d || 1, dir = [(z.x - e[0]) / l, (z.z - e[2]) / l], id = z.id % 1296;
      if (DG.big(z)) { if (d < L.near * 1.5) { Net.ev('dgfz', [id, up]); DG.freeze(z, DG.me(), up, 1); } sl.push(id); this.chill(z, up); G.hurtZ(z, hp * .5 * w, { k: 'bird', nochain: 1, nosh: 1, dir }); continue; }
      if (z.giF > G.t && z.giW || z.giF > G.t && d < L.near) { G.hurtZ(z, 1, { k: 'bird', nochain: 1, dir }); continue; } // standing there frozen already: it goes to pieces
      if (d < L.near && k < L.k) { k++; Net.ev('dgfz', [id, up]); DG.freeze(z, DG.me(), up, 1); this.Q.push([G.t + this.ice + i++ * .035 + d * .012, z, dir]); this.last.frozen++; continue; }
      const f = clamp(1.25 - (d - L.near) / (L.far - L.near), .5, 1); sl.push(id); this.chill(z, up); this.last.slowed++; G.hurtZ(z, hp * L.part * f * w, { k: 'bird', nochain: 1, nosh: 1, dir }); }
    if (sl.length) Net.ev('sgcold', [up, ...sl.slice(0, 24)]); if (k) Snd.play('gffrost'); },
  // the spray itself, on every screen
  spray(m, yaw, pit, up) { const L = this.L[up], q = G.dir(yaw, pit), P = G.parts; for (let i = 0; i < L.n; i++) { const r = Math.sqrt((i + .5) / L.n) * L.a, a = i * 2.4 + rnd(-.3, .3), D = G.dir(yaw + Math.cos(a) * r, pit + Math.sin(a) * r * .62), v = rnd(30, 38), W = World.ray(...m, ...D, L.far), far = Math.min(W.t, L.far * rnd(.75, 1)); this.B.push({ x: m[0], y: m[1], z: m[2], vx: D[0] * v, vy: D[1] * v, vz: D[2] * v, t: 0, l: far / v, h: W.t < L.far * .98 && W.t <= far + .01, s: rnd(.55, .95), a: rnd(TAU), tr: rnd(0, .02), up }); }
    for (let i = 0; i < 26; i++) { const a = rnd(TAU), k = rnd(.0, .30), D = G.dir(yaw + Math.cos(a) * k, pit + Math.sin(a) * k), v = rnd(5, 26); P.push({ k: 2, x: m[0] + D[0] * .2, y: m[1] + D[1] * .2, z: m[2] + D[2] * .2, s: rnd(.10, .24), gs: 2.6, c: [2.6, 3.1, 3.7], a: rnd(.20, .42), t: 0, l: rnd(.35, .80), vx: D[0] * v, vy: D[1] * v, vz: D[2] * v, dr: 4.2, r: rnd(TAU) }); }
    for (let i = 0; i < 22; i++) { const a = rnd(TAU), k = rnd(0, .34), D = G.dir(yaw + Math.cos(a) * k, pit + Math.sin(a) * k), v = rnd(8, 24); P.push({ k: i % 3 ? 0 : 5, x: m[0], y: m[1], z: m[2], s: rnd(.012, .040), c: [.62, .86, 1], a: .95, t: 0, l: rnd(.25, .7), vx: D[0] * v, vy: D[1] * v, vz: D[2] * v, g: 3, dr: 2.2, r: rnd(TAU) }); }
    P.push({ k: 3, x: m[0] + q[0] * .15, y: m[1] + q[1] * .15, z: m[2] + q[2] * .15, s: .16, gs: 7, c: [.75, .92, 1], a: .8, t: 0, l: .07, vx: 0, vy: 0, vz: 0, r: 0 }); G.lights.push({ x: m[0] + q[0], y: m[1] + q[1], z: m[2] + q[2], r: 8, c: [.55, .95, 1.45], t: 0, l: .16 }); },
  B: [], splat(b) { const P = G.parts; for (let i = 0; i < 4; i++) P.push({ k: i ? 5 : 2, x: b.x, y: b.y, z: b.z, s: i ? rnd(.012, .03) : .16, gs: i ? 0 : 1.1, c: i ? [.72, .86, .96] : [1.4, 1.8, 2.3], a: i ? 1 : .34, t: 0, l: rnd(.3, .6), vx: rnd(-1.6, 1.6), vy: rnd(.3, 2), vz: rnd(-1.6, 1.6), g: i ? 9 : 0, r: rnd(TAU) }); },
  tick(dt) { if (this.Q.length) { const D = this.Q.filter(q => q[0] <= G.t); if (D.length) { this.Q = this.Q.filter(q => q[0] > G.t); for (const [, z, dir] of D) if (G.zs.includes(z) && !z.dying) G.hurtZ(z, 1, { k: 'bird', nochain: 1, dir }); } }
    for (const b of this.B) { b.t += dt; b.vy -= 5 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.tr -= dt; if (b.tr < 0) { b.tr = .022; G.parts.push({ k: 2, x: b.x, y: b.y, z: b.z, s: .06, gs: .6, c: [2.2, 2.7, 3.3], a: .24, t: 0, l: .26, vx: 0, vy: 0, vz: 0, r: b.a }); } if (b.t >= b.l) { b.x -= b.vx * .004; b.y -= b.vy * .004; b.z -= b.vz * .004; if (b.h) this.splat(b); } } if (this.B.length) this.B = this.B.filter(b => b.t < b.l);
    // the cold ones steam a little, so you can see which they are
    this.f = (this.f || 0) - dt; if (this.f < 0) { this.f = .11; for (const z of G.zs) if (this.cold(z) && hypot(z.x - G.P.x, z.z - G.P.z) < 24) G.parts.push({ k: Math.random() < .4 ? 2 : 0, x: z.x + rnd(-.25, .25), y: z.y + (z.crawl ? rnd(.1, .5) : rnd(.4, 1.6)), z: z.z + rnd(-.25, .25), s: rnd(.02, .05), gs: .35, c: [1.1, 1.5, 2], a: .30, t: 0, l: rnd(.5, .9), vx: rnd(-.1, .1), vy: rnd(-.35, .05), vz: rnd(-.1, .1), r: rnd(TAU) }); } },
};
Object.assign(GUNS.macaw, { mag: 8, res: 40, rpm: 78, rec: 5.2, rl: 2.0 }); for (const i of [0, 1, 2, 3]) LVFLY.ammo[i] = [8, 40]; DG.PACK = 8;
{ const bd0 = G.birds, st0 = G.start, tk0 = G.tick, zt0 = G.zTick, fr0 = G.fire, hd0 = Net.handle, sy0 = DG.say, hl0 = HU.HELP;
  Object.assign(G, {
    start(...a) { SGN.Q = []; SGN.B = []; return st0.apply(this, a); },
    // every shot of this gun, mine or a friend's, comes through here. n0: the gum that throws two hopping balls keeps doing that
    birds(m, yaw, pit, up, mine, n0) { if (n0) return bd0.call(this, m, yaw, pit, up, mine, n0); up = up ? 1 : 0; SGN.n++; if (mine) this.mcT = this.t; SGN.spray(m, yaw, pit, up); if (mine) SGN.shoot(yaw, pit, up); },
    fire(w, g, free) { const r = fr0.call(this, w, g, free); if (w.id === 'macaw') this.later(SGN.PUMP[0], () => { if (this.P && this.P.guns[this.P.cur] === w && !(this.P.rl > 0)) { Snd.play('gfpump'); this.later(.22, () => Snd.play('gfpump')); } }); return r; },
    tick(dt) { const r = tk0.call(this, dt); if (this.P) SGN.tick(dt); return r; },
    // a cold one walks and crawls at a part of its speed. The host moves them, everybody sees it
    zTick(dt) { const L = []; for (const z of this.zs) if (z.sgT > this.t && !z.dying && z.spd > 0) { L.push([z, z.spd]); z.spd *= z.b ? Math.max(.7, z.sgK) : z.sgK; } else if (z.sgT && z.sgT <= this.t) z.sgT = z.sgK = 0; if (!L.length) return zt0.call(this, dt); const P = L.map(([z]) => [z.x, z.z, z.crawl]), S = L.map(([z]) => z.spd); try { return zt0.call(this, dt); } finally { L.forEach(([z, v], i) => { if (z.spd === S[i]) z.spd = v; if (P[i][2] && !(z.giF > this.t)) { z.x = lerp(P[i][0], z.x, z.sgK); z.z = lerp(P[i][1], z.z, z.sgK); } }); } },
  });
  Net.handle = function (q, k, d) { if (k === 'sgcold') { if (this.playing && G.P && Array.isArray(d)) for (const id of d.slice(1, 25)) { const z = G.zs.find(z => z.id % 1296 === id); if (z) SGN.chill(z, d[0] ? 1 : 0); } return; } return hd0.call(this, q, k, d); };
  // the words that told of the hopping ball
  const W = { 'Nine hops a ball, and the ice holds longer': 'A wider, colder blast, and it reaches farther', 'A ball hops from one to the next and freezes them. Shoot or stab them to bits': 'Up close it freezes them and they shatter. Farther out it slows them down' };
  DG.say = function (a, b, ...r) { return sy0.call(this, a, W[b] || b, ...r); };
  HU.HELP = function () { const L = hl0.call(this); for (const p of L) for (const q of p[1]) if (q[0] === 'Snowball Launcher') q[1] = q[1].replace('Shoot or stab what it freezes.', 'It fires like a pump shotgun: up close they freeze and shatter, farther out they slow down.'); return L; };
}
// ---- the pump: the wooden sleeve comes back and goes home after every shot, with the hand on it
{ const s0 = snowParts; snowParts = function (D, o) { const pz = o.on ? 0 : SGN.pump(G.P ? G.P.fireT : 9) * .078; return s0.call(this, pz ? (q, m, t) => D(q, q === o.pt.pumpg ? M.mul(M.id(), m, M.trs(M.id(), 0, 0, pz)) : m, t) : D, o); };
  const vg = View.viewGun; View.viewGun = function (...a) { const g = this.guns.macaw, P = G.P, w = P && P.guns && P.guns[P.cur]; if (!g || !g.lh || !w || w.id !== 'macaw') return vg.apply(this, a); const z = g.lh[2]; g.lh[2] = z + (P.rl > 0 ? 0 : SGN.pump(P.fireT) * .078); try { return vg.apply(this, a); } finally { g.lh[2] = z; } }; }
// ---- the balls in the air
{ const q0 = View.quest; View.quest = function (dt, t) { q0.call(this, dt, t); const R = this.R, m = this.birdM && (this.birdM[0] || [])[0]; if (m) for (const b of SGN.B) R.draw(m, M.trs(M.id(), b.x, b.y, b.z, b.a + b.t * 14, b.t * 17, 0, b.s * .42)); }; }
// ---- deeper than before: a thump in the chest over the puff of air
{ const m0 = FX.macaw; if (m0) FX.macaw = function (s, t, at, p) { m0.call(this, s, t, at, p); const o = at(1.15, .35); s.tone(o, t, .30, 120, 1.1, 'sine', 34); s.noise(o, t, .16, 1500, 1, 'lowpass', 160); s.noise(o, t + .02, .30, 6500, .32, 'highpass', 3200); }; }
