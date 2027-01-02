// The Dead Riders. Every four to six rounds nobody climbs on: a whole posse of the dead comes out of the country on both sides at once, and nothing else. You hear the hooves long before you see them.
// The last one down always leaves a Full House of ammo beside you. Goes after train_riders.js, whose riders these are; here is only the round.
const DRS = { first: [8, 9], gap: [9, 12], n: (r, p) => Math.min(26, 7 + Math.floor(r * .55) + (p - 1) * 4), most: (r, p) => Math.min(Cfg.quality === 'Smooth' ? 4 : 8, 4 + (r > 9 ? 1 : 0) + (r > 16 ? 1 : 0) + p), gap0: [1.0, 2.6], hold: 40, hp: .74 };
const DR = { on: 0, next: 5, ahead: 0, got: 0, t: 0, wait: 0, red: 0, log: [],
  plan(r) { this.next = r + Trip.int(...DRS.gap); },
  // is the round r theirs? Not with the train in a town, or on its way into one
  may() { return !Train.st && !World.town && !Trip.tu && !(typeof SUP !== 'undefined' && SUP.on); },
  begin(r) { this.on = r; this.got = 0; this.t = 0; this.wait = 0; BAND.ride = 1; G.msg = { a: 'DEAD RIDERS', b: 'They come from both sides', t: 5 }; WST.play('toll', null, null, .9, { r: .62 }); WST.play('toll', null, null, .6, { r: .5, d: 1.2 }); for (const s of [-1, 1]) WST.any('whinny', 3, s * 16, 30, 1, { carry: .7, d: 1.4 + (s > 0 ? .8 : 0), r: .78 }); },
  end() { this.on = 0; BAND.ride = 0; } };
{ const st0 = G.start, br0 = G.beginRound, sp0 = G.spawn, mx0 = G.maxFor, oc0 = G.onClear, ok0 = G.onKill, gf0 = G.gapFor, ht0 = G.hostTick, h0 = Net.handle, tk0 = G.tick, md0 = G.maybeDrop, or0 = G.onRound;
  Object.assign(G, {
    start(...a) { const q = st0.apply(this, a); DR.end(); DR.next = Trip.int(...DRS.first); DR.ahead = 0; DR.log = []; DR.red = 0; return q; },
    // while the round before is being cleared up the line is laid over open ground for them
    onClear() { oc0.call(this); if (DR.on) DR.end(); if (!this.host) return; const r = this.round + 1; if (r >= DR.next) DR.next = SUP.on || Trip.tu || Train.st ? r + 1 : r; if (r === DR.next) { if (Line.w(0, Train.s + TRIP.ahead + 60) < .99) Trip.onward(Train.s + TRIP.ahead, 0); Trip.left = Math.max(Trip.left, 2); if (Trip.next <= r) Trip.next = r + 1; DR.ahead = 1; Net.ev('drn', 1); } },
    beginRound(r) { const mine = r >= DR.next; DR.ahead = 0; br0.call(this, r); DR.end(); if (!mine) return; if (!DR.may()) { DR.next = r + 1; return; } this.left = DRS.n(r, 1 + Net.count()); DR.begin(r); DR.plan(r); Net.ev('drs', r); this.spawnT = 3.2; RD.left = 0; RD.due = 0; },
    maxFor(r, n, t) { return DR.on ? DRS.most(r, n) : mx0.call(this, r, n, t); },
    gapFor(r) { return DR.on ? rnd(...DRS.gap0) : gf0.call(this, r); },
    spawn() {
      if (!DR.on) return sp0.call(this); RD.rN = this.round; RD.left = 0; RD.due = 0;
      // no open ground, or the brakes are on: they wait for it a while, then the rest come on foot
      if (!RD.ok(60) || !this.hunterOk()) { if (DR.wait < DRS.hold && !Train.st) return false; return sp0.call(this); }
      const n0 = this.zs.length; if (!sp0.call(this) || this.zs.length <= n0) return false; const z = this.zs[this.zs.length - 1]; if (z.b || z.dog || z.eb || z.enf) return true; z.rn = null; RD.side = DR.got % 2 ? -1 : 1; const q = this.zs.filter(o => o.rd).length; this.hunterIn(z); z.z += (q % 3) * 3; z.mhp = z.hp = Math.round(z.hp * DRS.hp); DR.got++; return true; },
    hostTick(dt, ...a) { if (DR.on) { DR.t += dt; if (RD.ok(60)) DR.wait = 0; else DR.wait += dt; } return ht0.call(this, dt, ...a); },
    maybeDrop(z) { if (!DR.on) md0.call(this, z); },
    // the last of them: always ammo, on the boards beside whoever is nearest
    onKill(z, by, o) { const last = DR.on && this.left <= 0 && !this.zs.some(q => q !== z && !q.dying && q.hp > 0); ok0.call(this, z, by, o); if (last && DR.on && this.host) { const L = [this.P, ...Net.others()].filter(q => q && !q.dead && !q.down && q.x < 20), q = L.sort((a, b) => hypot(a.x - z.x, a.z - z.z) - hypot(b.x - z.x, b.z - z.z))[0]; if (q) { const on = Math.abs(q.x) < HW(q.z), x = clamp(q.x + Math.sign(z.x - q.x) * 1.2, -3.2, 3.2), zz = clamp(q.z + 1.1, TZ0 + 1.5, JUNK.end() - 1.6); this.mkDrop('ammo', on ? x : Math.sign(q.x) * 2.4, LOCKED.has(carAt(zz)) && q.y < RF - .7 ? q.z : zz); } DR.log.push([this.round, DR.got]); DR.end(); Net.ev('drs', 0); } },
    onRound(r) { const q = or0.call(this, r); if (DR.on) this.msg = { a: 'DEAD RIDERS', b: 'Round ' + r + '. They come from both sides', t: 5 }; return q; },
    tick(dt) { tk0.call(this, dt); DR.red = damp(DR.red, DR.on ? 1 : DR.ahead ? .35 : 0, .5, dt); if (DR.on && this.over) DR.end(); },
  });
  Net.handle = function (q, k, d) { if (k === 'drs') { if (this.playing) { if (+d > 0) DR.begin(d | 0); else DR.end(); DR.ahead = 0; } return; } if (k === 'drn') { if (this.playing) DR.ahead = 1; return; } return h0.call(this, q, k, d); };
  // hooves in the distance, before there is anything to see
  const t0 = WST.tick; WST.tick = function (dt) { t0.call(this, dt); if (!this.on || !this.buf || G.mode !== 'play' || !DR.ahead) return; DR.hv = damp(DR.hv || 0, .34, .25, dt); this.loop('gallop', DR.hv, .82, 620, .5 * Math.sin(G.t * .3)); };
  if (typeof Save !== 'undefined') Save.add('riders', () => [DR.next], v => { v = Save.list(v); DR.next = Save.int(v[0], 1, 1e4, G.round + 4); });
}
