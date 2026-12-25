// They file in. One, two, three of them, then a few more, and only late in a round is the hill full. Shared by every map; load it last of everything that sets the pace (after quick.js and a map's own pace).
// Host only: the others see what the host lets in.
const PACE = {
  w: 0, n: 0, pk: 0, hush: 0, bad: 0, at: null, atN: 0, hard: 1, // seconds into this wave, how many came in it, the most there were at once, quiet left, seconds without a place to come from, where the last one came in
  fresh(k) { this.w = k || 0; this.n = k ? 3 : 0; this.pk = 0; this.at = null; this.atN = 0; },
  // the most there may be at once, this far into a wave
  most(r, n, cap) { const w = this.w, rate = .30 + Math.min(r, 24) * .052 + (n - 1) * .14; return Math.min(cap, Math.floor(1.6 + Math.min(1, r / 14) + w * rate + Math.max(0, w - 12) * rate * .8)); },
  // seconds until the next one may come: the first ones far apart, later ones closer. Once a wave stands, what you kill is replaced sooner
  gap(r) { const b = Math.max(.62, 2.35 * Math.pow(.93, r - 1)), f = this.n < 3 ? 1.35 : this.n < 8 ? 1.12 : this.w > 24 ? .72 : 1; return Math.max(.34, b * f / (1 + (r < 8 ? .05 : .16) * Net.count())) / this.hard; },
};
{ const br = G.beginRound, ht = G.hostTick, sp = G.spawn, sd = G.spread, td = G.takeDrop, s0 = G.start, cap = G.capFor;
  Object.assign(G, {
    start() { s0.call(this); PACE.fresh(); PACE.hush = PACE.bad = 0; },
    // about seven seconds of the round's end, two and a half of the next one's quiet, and then the first of them still has to walk
    beginRound(r) { br.call(this, r); PACE.fresh(); PACE.hush = 0; PACE.bad = 0; this.spawnT = Math.max(this.spawnT, r > 1 ? 2.6 : 1.4); },
    maxFor(r, n) { return PACE.most(r, n, r < 9 ? Math.min(24, 8 + r * 2 + (n - 1) * 3) : cap.call(this, n, r)); },
    gapFor(r) { return PACE.gap(r); },
    // shuffling, jogging, sprinting. Nobody jogs in rounds 1 and 2, a handful sprint in round 6, and it never goes past a little over half of them
    gaitFor(r) { const u = Math.random(); if (r < 3) return 0; if (r < 6) return u < .14 * (r - 2) ? 1 : 0; const s = Math.min(.55, .10 + (r - 6) * .037), w = Math.max(.14, .46 - (r - 6) * .03); return u < w ? 0 : u > 1 - s ? 2 : 1; },
    hostTick(dt, ...a) {
      const q = PACE, z = this.zs.length, had = this.left; if (this.wait <= 0 && this.left > 0) { q.w += dt; q.pk = Math.max(q.pk * Math.pow(.93, dt), z);
        // the field is empty and more are due: a few seconds to breathe, then they file in again
        if (q.pk >= 5 && z <= 1 && !(q.hush > 0)) { q.hush = this.round < 10 ? 4.5 : this.round < 20 ? 3.8 : 3; q.fresh(Math.min(7, this.round * .45)); } if (q.hush > 0) { q.hush -= dt; this.spawnT = Math.max(this.spawnT, .05); } }
      const r = ht.call(this, dt, ...a); if (this.left < had) { q.n++; q.bad = 0; } return r;
    },
    takeDrop(k, me) { const r = td.call(this, k, me); if (k === 'tide' && this.left > 0) { PACE.hush = 5; PACE.fresh(Math.min(6, this.round * .4)); } return r; },
    // three or four in a row come from the same side, one behind the other, before it changes
    spread(x, z, P) { let c = sd ? sd.call(this, x, z, P) : 0; const A = PACE.at; if (A && PACE.atN > 0 && !(this.back > 0)) c += Math.min(260, Math.max(0, hypot(x - A[0], z - A[1]) - 7) * 16); return c; },
    pickN() { return PACE.at && PACE.atN > 0 ? 2 : this.round < 8 ? 4 : 6; },
    // nobody climbs out of the ground beside you, or right in front of you. When there is no other place left for a while it gets closer
    tooNear(s, T) { const near = PACE.bad > 2.5 ? 8 : 14, sight = PACE.bad > 1.2 ? 0 : 21; return T.some(q => { const dx = s.x - q.x, dz = s.z - q.z, d = hypot(dx, dz); if (d < near) return true; if (d > sight) return false; const o = q.me ? this.P : Net.others().find(e => e.id === q.id); return !!o && Math.abs(angd(o.yaw || 0, Math.atan2(-dx, -dz))) < .75; }); },
    spawn() { if (PACE.hush > 0 && !(this.brutes > 0 && this.back > 0)) return false; const id = this.zid, ok = sp.call(this); if (!ok) { PACE.bad += .2; return ok; } const z = this.zs[this.zs.length - 1]; if (this.zid !== id && z && z.id >= id && !z.b && !z.dog && z.st !== undefined) { if (z.run && this.round < 6) z.spd *= .82; if (PACE.atN > 0) PACE.atN--; else { PACE.at = [z.x, z.z]; PACE.atN = this.round < 14 ? 2 + (Math.random() * 2 | 0) : 1; } } return ok; },
  });
}
