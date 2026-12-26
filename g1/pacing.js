// They file in. One, two, three of them, then a few more, and only late in a round is the hill full. Shared by every map; load it last of everything that sets the pace (after quick.js and a map's own pace).
// Host only: the others see what the host lets in.
const PACE = {
  w: 0, n: 0, pk: 0, hush: 0, bad: 0, at: null, atN: 0, hard: 1, // seconds into this wave, how many came in it, the most there were at once, quiet left, seconds without a place to come from, where the last one came in
  fresh(k) { this.w = k || 0; this.n = k ? 3 : 0; this.pk = 0; this.at = null; this.atN = 0; },
  // the most there may be at once, this far into a wave
  most(r, n, cap) { const w = this.w, rate = (.44 + Math.min(r, 24) * .055 + (n - 1) * .16) * (typeof MAP === 'object' && MAP.rush || 1); return Math.min(cap, Math.floor(1.9 + Math.min(1.5, r / 8) + w * rate + Math.max(0, w - 12) * rate * .8)); },
  // seconds until the next one may come: the first ones far apart, later ones closer. Once a wave stands, what you kill is replaced sooner
  gap(r) { const b = Math.max(.50, 1.95 * Math.pow(.87, Math.min(r, 6) - 1) * Math.pow(.96, Math.max(0, r - 6))), f = this.n < 3 ? 1.15 : this.n < 8 ? 1 : this.w > 24 ? .75 : .95; return Math.max(.30, b * f / (1 + (r < 8 ? .12 : .16) * Net.count())) / this.hard / (typeof MAP === 'object' && MAP.rush || 1); },
};
{ const br = G.beginRound, ht = G.hostTick, sp = G.spawn, sd = G.spread, td = G.takeDrop, s0 = G.start, cap = G.capFor;
  Object.assign(G, {
    start() { s0.call(this); PACE.fresh(); PACE.hush = PACE.bad = 0; },
    // about seven seconds of the round's end, two and a half of the next one's quiet, and then the first of them still has to walk
    beginRound(r) { br.call(this, r); PACE.fresh(); PACE.hush = 0; PACE.bad = 0; this.spawnT = Math.max(this.spawnT, r > 1 ? 1.6 : 1.2); },
    maxFor(r, n) { return PACE.most(r, n, r < 9 ? Math.min(24, 9 + r * 2 + (n - 1) * 3) : cap.call(this, n, r)); },
    gapFor(r) { return PACE.gap(r); },
    // shuffling, jogging, sprinting. Round 1 is calm, the first few jog in round 2, most of them by round 5, a handful sprint from round 5, and it never goes past a little over half of them
    gaitFor(r) { const u = Math.random(); if (r < 2) return 0; const s = r < 5 ? 0 : Math.min(.58, .10 + (r - 5) * .045), w = r < 6 ? [1, 1, .82, .60, .42, .30][r] : Math.max(.12, .25 - (r - 6) * .02); return u < w ? 0 : u > 1 - s ? 2 : 1; },
    hostTick(dt, ...a) {
      const q = PACE, z = this.zs.length, had = this.left; if (this.wait <= 0 && this.left > 0) { q.w += dt; q.pk = Math.max(q.pk * Math.pow(.93, dt), z);
        // the field is empty and more are due: a few seconds to breathe, then they file in again
        if (q.pk >= 5 && z <= 1 && !(q.hush > 0)) { q.hush = this.round < 10 ? 3 : 2.5; q.fresh(Math.min(7, this.round * .45)); } if (q.hush > 0) { q.hush -= dt; this.spawnT = Math.max(this.spawnT, .05); } }
      const r = ht.call(this, dt, ...a); if (this.left < had) { q.n++; q.bad = 0; } return r;
    },
    takeDrop(k, me) { const r = td.call(this, k, me); if (k === 'tide' && this.left > 0) { PACE.hush = 5; PACE.fresh(Math.min(6, this.round * .4)); } return r; },
    // three or four in a row come from the same side, one behind the other, before it changes
    spread(x, z, P) { let c = sd ? sd.call(this, x, z, P) : 0; const A = PACE.at; if (A && PACE.atN > 0 && !(this.back > 0)) c += Math.min(260, Math.max(0, hypot(x - A[0], z - A[1]) - 7) * 16); return c; },
    pickN() { return PACE.at && PACE.atN > 0 ? 2 : this.round < 8 ? 4 : 6; },
    // nobody climbs out of the ground beside you, or right in front of you. When there is no other place left for a while it gets closer
    tooNear(s, T) { const near = PACE.bad > 2.5 ? 8 : 14, sight = PACE.bad > 1.2 ? 0 : 21; return T.some(q => { const dx = s.x - q.x, dz = s.z - q.z, d = hypot(dx, dz); if (d < near) return true; if (d > sight) return false; const o = q.me ? this.P : Net.others().find(e => e.id === q.id); return !!o && Math.abs(angd(o.yaw || 0, Math.atan2(-dx, -dz))) < .75; }); },
    spawn() { if (PACE.hush > 0 && !(this.brutes > 0 && this.back > 0)) return false; const id = this.zid, ok = sp.call(this); if (!ok) { PACE.bad += .2; return ok; } const z = this.zs[this.zs.length - 1]; if (this.zid !== id && z && z.id >= id && !z.b && !z.dog && z.st !== undefined) { if (!z.run) z.spd = Math.min(1.9, z.spd * (1.06 + .10 * Math.min(6, this.round - 1))); /* a shuffle that means it: about 1.1 metres a second in round 1, 1.7 from round 6 */ if (PACE.atN > 0) PACE.atN--; else { PACE.at = [z.x, z.z]; PACE.atN = this.round < 14 ? 2 + (Math.random() * 2 | 0) : 1; } } return ok; },
  });
}
