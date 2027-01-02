// A horde that is after you stays after you. Shared by every map; load it after game.js.
// Only a real stray is taken away and let in again near somebody: far from every player, out of everybody's sight, for a long time, or hopelessly stuck.
const CHASE = { far: 60, air: 45, wait: 26, farFew: 18, airFew: 14, waitFew: 3.5, lost: 9, lostFew: 2.5, slow: 14, run1: 22, run2: 34, near: 14, runFew: 13, nearFew: 8 }; // metres on foot, metres in a straight line, seconds
{
  const crowd = () => [G.P, ...Net.others()].filter(q => q && !q.dead); // somebody lying down, or hidden, still sees what is around them
  G.recall = function (dt, Z, T) {
    const A = crowd(), last = this.left + Z.length <= 3 + T.length; // the last handful of a round: they come to you, nobody has to go and look for them
    for (const z of Z) {
      if (z.gone || z.st === 0 || z.st === 7 || z.st === 5 || (z.age = (z.age || 0) + dt) < 6) continue;
      const few = last && !z.rd && !z.rn && !z.od; /* riders, and whoever runs beside a train, have ways of their own */ let m = 1e9; for (const q of A) m = Math.min(m, hypot(q.x - z.x, q.z - z.z) + Math.abs(q.y - z.y) * 2);
      if (hypot(z.x - (z.cx ?? 1e9), z.z - (z.cz ?? 1e9)) > 1.5) { z.cx = z.x; z.cz = z.z; z.ct = this.t; } const no = z.st === 1 && (z.pd > 5e4 && m >= 6 && this.t - z.ct > 3 || few && m > 3 && this.t - z.ct > 4 /* one of the last ones, standing about somewhere it can't get to you from */), w = z.st === 6 || z.pd > 5e4 ? m : (z.pd || m * 10) / 10; // no: it stands still and there is no way to anybody from there
      // the last ones have to get closer all the time. Nine seconds without that, and it walks in circles somewhere
      if (few && z.st === 1 && m > 3) { if (!(z.bw - 1 < w)) { z.bw = w; z.bwt = this.t; } else if (this.t - z.bwt > 9) z.fw = CHASE.slow + 1; } else if (few) { z.bw = undefined; z.fw = 0; }
      // left far behind and out of sight they pick up their feet, and fall back into their own step once they are close again
      if (few && z.st === 1 && !z.b && !z.crawl && !z.dog) { const v = this.round < 3 ? 2.9 : 4.2; if (w > CHASE.runFew && !no && z.spd < v) { z.hur ??= z.spd; z.spd = v; } else if (z.hur !== undefined && w < CHASE.nearFew) { z.spd = z.hur; z.hur = undefined; } }
      else if (z.st === 1 && !z.b && !z.crawl && !z.dog) { const v = w > CHASE.run2 ? (this.round < 3 ? 2.6 : 3.8) : w > CHASE.run1 ? (this.round < 3 ? 2 : 3) : 0; if (v && !no && z.spd < v) { if (z.hur || !this.seenZ(z)) { z.hur ??= z.spd; z.spd = v; } } else if (z.hur !== undefined && w < CHASE.near) { z.spd = z.hur; z.hur = undefined; } }
      const far = few ? w > CHASE.farFew && m > CHASE.airFew : w > CHASE.far && m > CHASE.air; z.fw = few && (m > 10 || z.fw > CHASE.slow) ? (z.fw || 0) + dt : 0; /* it should have been here long ago */ z.far = far || no || z.fw > CHASE.slow ? (z.far || 0) + dt : Math.max(0, (z.far || 0) - dt * 2);
      if (z.far > (no ? few ? CHASE.lostFew : CHASE.lost : few ? CHASE.waitFew : CHASE.wait)) { if (this.seenZ(z)) { z.far -= 1; continue; } this.sendOff(z, few); }
    }
  };
  // right above or below somebody is not the same as beside them: one that stands under the floor you are on, with no way up, used to count as seen for good
  { const s0 = G.seenZ; G.seenZ = function (z) { const A = crowd(); let low = 0; for (const q of A) { if (hypot(z.x - q.x, z.z - q.z) >= 2) continue; if (Math.abs(z.y - q.y) < 2.2) return true; low = 1; } if (!low) return s0.call(this, z); const P = this.P; return !P.dead && hypot(z.x - P.x, z.z - P.z) < 2 && P.pitch < (z.y < P.y ? -.7 : -9) || P.pitch > .7 && z.y > P.y; }; }
  G.sendOff = function (z, few) { z.gone = 1; this.left++; this.back = (this.back || 0) + 1; this.spawnT = Math.min(this.spawnT, few ? .2 : Math.max(.7, this.gapFor(this.round))); if (z.b) { this.brutes = (this.brutes || 0) + 1; (this.bhp = this.bhp || []).push([z.hp, z.mhp]); } };
  // it has not moved for 3 seconds. A crowd in a doorway or on the stairs does that all the time, so only the fourth time in a row counts, and never while somebody looks (or only after half a minute)
  G.stuckOut = function (z, d) { if (z.skT === undefined || this.t - z.skT > 3.6) z.skN = 0; z.skT = this.t; z.skN++; if (z.skN < 4) return false; if (z.skN < 10 && (d < 9 || this.seenZ(z))) return false; return true; };
}
// ---- the last one of a round is yours: people keep it alive on purpose. The Reaper leaves it alone ----
{
  const one = z => z && !z.b && !z.eb && !z.enf && !z.dying;
  G.lastOne = function () { if (this.left > 0) return null; let l = null; for (const z of this.zs) if (one(z)) { if (l) return null; l = z; } return l; };
  const a0 = G.applyHit; G.applyHit = function (z, dmg, by, o) { if (o && o.k === 'wbird' && one(z) && dmg >= z.hp && this.lastOne() === z) dmg = Math.max(0, z.hp - 1); return a0.call(this, z, dmg, by, o); }; // two birds at the same moment, or a friend's bird: the host has the last word
}
if (G.bdTick) { const t0 = G.bdTick; G.bdTick = function (dt) { const l = this.wb ? this.lastOne() : null; if (!l) return t0.call(this, dt); const B = this.wb; if (B.st === 'dive' && (B.tg === l || B.tid === l.id)) { B.st = 'orbit'; B.look = .25; B.tt = 0; } this.zs = this.zs.filter(z => z !== l); try { return t0.call(this, dt); } finally { if (!l.dying && !this.zs.includes(l)) this.zs.push(l); } }; }
