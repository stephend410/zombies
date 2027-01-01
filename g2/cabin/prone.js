// Lying down: hold the crouch button. Low camera, slow crawl, the gun stays up. A tap still crouches and slides as it always did.
// Lie down in front of a perk machine and it pays you 100 points, once for each machine and each player in a game.
// PPL also carries the small things this and the next files tell the others: s.pp = [who is lying, the forge, the goal, the ball x, y, z]
const PPL = { late: [], out: [], push() { const P = G.P, L = [P && P.prone ? 1 : 0]; if (Net.isHost) for (const f of this.out) L.push(...f()); return L; } };
const PRN = {
  hold: .35, low: .42, slow: .44, k: 0, h: 0, air: 0, in: 0, set: undefined, base: 1.62, n: 0,
  fresh() { this.k = this.h = this.air = this.in = this.n = 0; this.set = undefined; if (G.P) { G.P.prone = 0; G.P.prP = {}; } },
  mv: P => hypot(In.mx, In.my) > .1 || hypot(P.vx, P.vz) > .6, // moving at all: then the button slides
  // may somebody lie down right now: only standing still
  ok(P) { return !P.down && !P.dead && !P.vlt && P.gnd && !(P.sl > 0) && !P.sprint && !G.over && !this.mv(P); },
  go(P) { P.prone = 1; P.crouch = true; P.sprint = false; this.h = 0; this.n++; Snd.play('prdown'); if (typeof Feel !== 'undefined') Feel.rum(.28, .22, 110); },
  up(P, crouch) { P.prone = 0; P.crouch = !!crouch; this.h = 0; Snd.play('prup'); },
  // how high the eyes are: just off the floor, a little higher where the ground climbs ahead of you
  eye(P, b) { const u = smooth(0, 1, this.k); if (!(u > .001)) return b; let r = 0; for (const d of [.35, .7]) { const h = World.H(P.x - Math.sin(P.yaw) * d, P.z - Math.cos(P.yaw) * d, P.y); if (h - P.y < .8) r = Math.max(r, h - P.y); } this.rise = damp(this.rise || 0, clamp(r, 0, .4), 9, this.dt || .016); return lerp(b, this.low + this.rise, u); },
  before(P, dt) {
    const d = In.d, p = In.p; this.dt = dt; this.air = P.gnd ? 0 : this.air + dt;
    if (P.prone) {
      if (P.down || P.dead || P.vlt || P.sl > 0 || this.air > .22 || typeof ENF !== 'undefined' && ENF.held) this.up(P, 0);
      else if (p.jump) { p.jump = 0; this.up(P, 0); } else if (p.slide) { if (this.mv(P)) { P.prone = 0; P.crouch = false; this.h = 0; } /* out of a crawl it is a slide */ else { p.slide = 0; this.up(P, 1); } } else if (p.sprint || In.mode === 'keys' && d.sprint) this.up(P, 0);
    } else { if (p.slide) this.h = this.ok(P) ? 1e-6 : 0; if (!d.slide) this.h = 0; else if (this.h > 0) { if (!this.ok(P)) this.h = 0; else if ((this.h += dt) >= this.hold) this.go(P); } }
    if (P.prone) { P.crouch = true; P.sprint = false; this.perk(P); }
  },
  // a machine likes it when you lie down in front of it
  perk(P) { if (this.k < .6) return; for (const s of SPOTS) if (s.k === 'soup' && SOUPS[s.id] && hypot(s.x - P.x, s.z - P.z) < 2.1 && Math.abs(World.H(s.x, s.z) - P.y) < 1.2) { const L = P.prP ||= {}; if (L[s.id]) continue; L[s.id] = 1; G.pay(100); Snd.play('prcoin', s.x, s.z); if (typeof Feel !== 'undefined') Feel.rum(.15, .5, 120); for (let i = 0; i < 9; i++) G.parts.push({ k: 6, x: s.x - Math.sin(FACE[s.f]) * .55, y: P.y + .55, z: s.z - Math.cos(FACE[s.f]) * .55, s: rnd(.014, .024), c: [1, .74, .22], a: 1, t: 0, l: rnd(.5, .9), vx: rnd(-1, 1) - Math.sin(FACE[s.f]) * 1.2, vy: rnd(1, 2.6), vz: rnd(-1, 1) - Math.cos(FACE[s.f]) * 1.2, g: 9, r: rnd(TAU) }); } },
};
Object.assign(FX, {
  prcoin(s, t, at) { const o = at(.34, .25); s.tone(o, t, .10, 1318, .45, 'triangle'); s.tone(o, t + .075, .38, 1976, .5, 'triangle'); s.tone(o, t + .075, .22, 3952, .12, 'sine'); s.noise(o, t + .02, .05, 5200, .22, 'bandpass', 4200, 6); s.tone(o, t + .16, .05, 210, .5, 'sine', 90); },
  prdown(s, t, at) { const o = at(.30, .05); s.noise(o, t, .16, 620, .8, 'lowpass', 130); s.noise(o, t + .10, .12, 380, 1, 'lowpass', 80); s.tone(o, t + .10, .12, 92, .8, 'sine', 44); s.noise(o, t + .02, .22, 2400, .16, 'bandpass', 1300, .8); },
  prup(s, t, at) { const o = at(.20, .05); s.noise(o, t, .22, 1500, .3, 'bandpass', 700, .8); s.noise(o, t + .14, .07, 420, .7, 'lowpass', 110); },
});
{ const s0 = G.start, t0 = G.playerTick, e0 = G.eyeP, p0 = Net.push, r0 = Net.recv, b0 = View.person, c0 = View.gameCam; Object.assign(G, {
  start() { s0.call(this); PRN.fresh(); },
  playerTick(dt, ...a) { const P = this.P, q = PRN; if (!P) return t0.call(this, dt, ...a); q.before(P, dt); if (q.set !== undefined && P.eye === q.set) P.eye = q.base; const mx = In.mx, my = In.my, pr = P.prone; if (pr) { In.mx = mx * q.slow; In.my = my * q.slow; } q.k = damp(q.k, pr ? 1 : 0, pr ? 8 : 10, dt); if (!pr && q.k < .01) q.k = 0; q.in = 1; try { return t0.call(this, dt, ...a); } finally { q.in = 0; if (pr) { In.mx = mx; In.my = my; } if (P.prone) this.canV = false; q.base = P.eye; if (q.k > 0) P.eye = q.set = q.eye(P, P.eye); else q.set = undefined; } },
  // shots start where the camera is, also while the step above is still being worked out
  eyeP(...a) { const e = e0.apply(this, a); if (PRN.in && PRN.k > 0) e[1] += PRN.eye(this.P, this.P.eye) - this.P.eye; return e; },
});
  Object.assign(Net, {
    push(f) { const r = this.room; if (!r) return p0.call(this, f); this.room = { presence: s => { s.pp = this.on && this.playing && G.P ? PPL.push() : 0; return r.presence(s); } }; try { return p0.call(this, f); } finally { this.room = r; } },
    recv(id, s, ...a) { r0.call(this, id, s, ...a); const q = this.ps.get(id), L = s && Array.isArray(s.pp) ? s.pp : null; if (!q) return; q.pr = L && L[0] === 1 && !q.down && !q.dead ? 1 : 0; if (L && id === this.hostId && !this.isHost && this.on && this.playing) for (const f of PPL.late) f(L); },
  });
  // a teammate who lies down: the body stretched out on the floor, the gun in front, name and muzzle flash down there too
  View.person = function (id, x, y, z, yaw, o = {}) { if (o.menu || o.down) return b0.call(this, id, x, y, z, yaw, o); const q = Net.others().find(q => q.x === x && q.z === z && q.crew === id); if (!q || !q.pr) return b0.call(this, id, x, y, z, yaw, o); const b = b0.call(this, id, x, y + .07, z, yaw, { ...o, down: 1, cr: 0 }); if (q.y === y) q.y = y - .95; /* the next update puts it back */ return b; };
  // the view rocks a little from elbow to elbow
  View.gameCam = function (dt, asp) { c0.call(this, dt, asp); const c = this.cam, P = G.P; if (c && P && PRN.k > .05) { const v = Math.min(1, hypot(P.vx, P.vz)); c.roll = (c.roll || 0) + Math.sin(G.bob * 1.7) * .022 * PRN.k * v; } };
}
