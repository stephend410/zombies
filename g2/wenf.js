// The Enforcer, part two: what goes on in his head. He no longer does the same thing every time. He sees your face and runs, or he stands there and looks at you, or he just walks. When you have shaken him off he goes quiet and comes out of the side street you are running into.
// The host decides all of it. The others get the same small number as before (ENF.es): 10 he stands and stares, 11 the saw is revved up right before a run, 12 he walks after you, 13 the same with the saw as good as off.
{
  const E = ENF, z4 = r => clamp((r - 13) / 27, 0, 1);
  // ---- numbers by round ----
  Object.assign(E, {
    mood: 1, // 0: always runs at once, for the tests of the older parts
    hpFor(r, n) { r = Math.max(r, 8); return Math.round(44000 * Math.pow(r / 13, 1.7) * (1 + .16 * smooth(20, 29, r)) * (1 + 1.45 * (n - 1))); },
    // how much of him can be shot off in a second, however good the gun: a shade less every round, so late rounds are longer but never without end
    capFor(r) { return { gun: [lerp(.024, .018, z4(r)), .10], etc: [.0035, .03] }; },
    chg() { return ENFT.chg + clamp((G.round - 13) * .012, 0, .2); }, // a sprinting player does 7.2
    // the grip. He is stronger every round, and not equally strong every time: gT, how long you have, comes from the host
    pull(r) { return lerp(.066, .059, z4(r)); },
    holdT(r) { return clamp(5 - (r - 13) * .03, 4.2, 5) * rnd(.74, 1.4); }, // six presses a second is an even chance at round 13, seven at 30
    hurts: .34, // what is left of you when you get out
    grace: .5,  // a guest who tears loose at the last moment is heard, though the news is late
  });
  // ---- who can see this spot? Every player, whichever way they look, and where they will be in a moment ----
  const eyes = () => { const L = []; if (G.P && !G.P.dead) L.push([G.P.x, G.P.y + (G.P.eye || 1.6), G.P.z, G.P.vx || 0, G.P.vz || 0]); for (const q of Net.others()) if (!q.dead) L.push([q.x, q.y + (q.cr ? 1 : 1.62), q.z, q.vx || 0, q.vz || 0]); return L; };
  E.eyes = eyes;
  const FEW = [[0, 2.2], [0, 1.2], [0, .5], [2.2, 1.7], [-2.2, 1.7], [2.2, .9], [-2.2, .9]], ALL = [...FEW, ...[-1.4, -.8, -.4, .4, .8, 1.4].flatMap(o => [[o, 2], [o, 1.3], [o, .6]])]; // a wide outline round him: a gap in a fence must not give him away
  E.seen = function (x, z, y, L = this.eyes()) {
    for (const p of L) for (const w of [0, .14, .35]) { if (w && Math.abs(p[3]) + Math.abs(p[4]) < 1) continue; const ex = p[0] + clamp(p[3], -9, 9) * w, ez = p[2] + clamp(p[4], -9, 9) * w; if (hypot(x - ex, z - ez) > 58) continue; if (w && !World.walk(ex, ez)) continue;
      const a = Math.atan2(x - ex, z - ez), c = Math.cos(a) * .5, s = -Math.sin(a) * .5; for (const [o, h] of w ? FEW : ALL) { const X = x + c * o, Z = z + s * o, dx = X - ex, dy = y + h - p[1], dz = Z - ez, d = hypot(dx, dy, dz) || .01; if (World.ray(ex, p[1], ez, dx / d, dy / d, dz / d, d).t > d - .3) return true; } }
    return false;
  };
  E.unseen = function (x, z, y) { const q = this.z, L = this.eyes(); if (y === undefined) y = World.H0(x, z); return !L.some(p => hypot(p[0] - x, p[2] - z) < 11) && !this.seen(q.x, q.z, q.y, L) && !this.seen(x, z, y, L); };
  // ---- cut you off: he was out of everybody's sight, and he comes out where you are heading, from the side or ahead. Only as far from where he was last seen as he could have walked, always out of view, always on foot from there ----
  E.cut = function (q) {
    const z = this.z, L = this.eyes(); if (this.seen(z.x, z.z, z.y, L)) return false; const w = this.who(q.id), v = hypot(q.vx || 0, q.vz || 0), dir = v > 1.5 ? Math.atan2(q.vx, q.vz) : w ? Math.atan2(-Math.sin(w.yaw), -Math.cos(w.yaw)) : rnd(TAU), F = G.flowTo('enfc', q.x, q.z, q.y), far = 9 + 7.5 * Math.min(12, this.st - (this.sn || 0)), g = this.goal(), HB = G.flowTo('enfb', g[0], g[1], this.bk.y); const C = [];
    for (let i = 0; i < 46; i++) { const a = dir + rnd(-1.25, 1.25), r = rnd(12.5, 27), x = q.x + Math.sin(a) * r, Z = q.z + Math.cos(a) * r, k = World.ci(x, Z); if (k < 0 || hypot(x - z.x, Z - z.z) > far) continue; if (!World.walk(x, Z) || World.nav[k] !== 1 || World.area[k] === 11 || !World.open.has(World.area[k]) || !World.reach(x, Z) || World.deck[k]) continue;
      const y = World.H0(x, Z); if (F[k] > 430 || F[k] < 100 || HB[k] > 60000 || L.some(p => hypot(p[0] - x, p[2] - Z) < 12)) continue; const s = F[k] * .02 + Math.abs(Math.abs(angd(dir, a)) - .6) * 5 + rnd(3); C.push([x, Z, y, s]); }
    C.sort((a, b) => a[3] - b[3]); const PL = [G.P, ...Net.others()].filter(p => p && !p.dead), front = c => PL.some(p => { const dx = c[0] - p.x, dz = c[1] - p.z, d = hypot(dx, dz); return d < 32 && (dx * -Math.sin(p.yaw) + dz * -Math.cos(p.yaw)) / (d || 1) > .42; }), best = C.filter(c => !front(c)).slice(0, 9).find(c => !this.seen(c[0], c[1], c[2], L)); /* never in front of anybody, not even behind a wall: a gap there would give him away */ if (!best) return false; [z.x, z.z, z.y] = best; z.cs = 0; z.stuck = 0; z.lx = z.x; z.lz = z.z; z.px = z.x; z.pz = z.z; z.yaw = Math.atan2(-(q.x - z.x), -(q.z - z.z)); this.cuts = (this.cuts || 0) + 1; this.tgt = q.id; this.lp = [q.x, q.z, q.y]; this.g = null; this.shadow(); return true;
  };
  E.shadow = function () { this.vis = 0; this.lost = 0; this.wk = rnd(10, 15); this.smT = 0; this.set(13); };
  // ---- the switchboard ----
  const set0 = E.set, go0 = E.go, ai0 = E.ai, quiet0 = E.quiet, rev0 = E.rev, take0 = E.take, kill0 = E.kill, fresh0 = E.fresh;
  E.fresh = function () { fresh0.call(this); this.sn = this.cuts = this.lone = this.swT = this.hb = 0; this.scr = -99; this.rest = 0; this.fk = 6; this.ltg = null; this.ltT = -99; this.vis = 0; };
  E.go = function (i) { this.CAP = this.capFor(G.round); go0.call(this, i); };
  E.set = function (e) {
    if (e === 3 && this.es === 2 && this.s === 3 && this.mood) { // he has seen your face. What now?
      const P = G.targets().find(q => String(q.id) === String(this.tgt)), d = P ? hypot(P.x - this.z.x, P.z - this.z.z) : 0, k = Math.random(); if (d > 9 && k < .14) { this.stT = rnd(.9, 1.8); e = 10; } else if (d > 9 && k < .22) { this.wk = rnd(3, 6.5); e = 12; } }
    if (e === 2) this.scr = this.st; if (e === 3) { this.bu = rnd(6, 10); this.vis = 1; this.lost = 0; } set0.call(this, e);
  };
  E.quiet = function (lost) { quiet0.call(this, lost); if (!this.home) this.fk = this.st + (Math.random() < .85 ? rnd(.8, 2.6) : rnd(5, 9)); };
  E.rev = function () { const e = this.es, t = this.et; if (this.s !== 3 || e < 10) return rev0.call(this); return e === 11 ? t < .34 ? smooth(.02, .14, t) * .8 : t < .48 ? .8 - .5 * smooth(.34, .48, t) : .3 + .7 * smooth(.48, .62, t) : e === 12 && Math.sin(this.st * 1.9) * Math.sin(this.st * .83 + 1) > .7 ? .3 : 0; };
  // how loud the saw is: held back while he stares, as good as off while he comes up on you quietly
  E.vol = function () { const e = this.es, w = e === 13 ? (this.farOff > 13 ? .42 : .05) : e === 10 ? .30 : 1, n = performance.now(), dt = clamp((n - (this.voT || n)) / 1000, 0, .05); this.voT = n; return this.vo = damp(this.vo === undefined ? 1 : this.vo, w, e === 11 ? 20 : 3.2, dt); };
  E.take = function (P) {
    if (!P.me && hypot(P.x + clamp(P.vx || 0, -8, 8) * .13 - this.z.x, P.z + clamp(P.vz || 0, -8, 8) * .13 - this.z.z) > 2.75) return; // a guest is a moment further on than the host sees him
    take0.call(this, P); if (this.es === 5 && this.gr === P.id) { this.gT = this.holdT(G.round); this.need = this.z.mhp * (.026 + .012 * z4(G.round)); } };
  { const l0 = E.loose; E.loose = function () { l0.call(this); this.rest = this.st + 11; }; } // whoever tore loose gets a moment to get away and breathe
  E.kill = function () { if (!this.mine() && this.et < this.gT + this.grace) return; kill0.call(this); };
  // ---- host: his mind, after the old rules have had their turn ----
  E.ai = function (dt) {
    if (this.st > ENFT.hunt && this.es > 9) this.quiet(); ai0.call(this, dt); const z = this.z; if (!z || this.s !== 3 || z.dying) return;
    this.snT = (this.snT || 0) - dt; if (this.snT <= 0) { this.snT = .2; if (this.seen(z.x, z.z, z.y)) this.sn = this.st; }
    if (!this.mood) return; const T = G.targets().filter(q => String(q.id) !== String(this.gr)), P = T.find(q => String(q.id) === String(this.tgt)) || null, w = P && this.who(P.id), d = P ? hypot(P.x - z.x, P.z - z.z) : 99, lev = P && Math.abs(P.y - z.y) < 1.9, face = P ? Math.atan2(-(P.x - z.x), -(P.z - z.z)) : z.yaw, off = Math.abs(angd(z.yaw, face)), slow = (G.wfx('taffy') ? .65 : 1) * (1 - clamp((this.hv || 0) * 9, 0, .38)), e = this.es;
    const turn = r => { z.yaw += clamp(angd(z.yaw, face), -r * dt, r * dt); }, stand = () => { z.cs = damp(z.cs, 0, 8, dt); this.move(dt); }, wedged = (t, mv) => { z.stuck += dt; if (z.stuck < t) return false; const b = hypot(z.x - z.lx, z.z - z.lz) < mv; z.stuck = 0; z.lx = z.x; z.lz = z.z; return b; };
    if (P) { this.ltg = P.id; this.ltT = this.st; } if (e > 9) { if (!P) { this.quiet(); return; } this.lsT = (this.lsT || 0) - dt; if (this.lsT <= 0) { this.lsT = .1; this.vis = d < 36 && this.los(P, w.eye) ? 1 : 0; } if (this.vis) { this.lost = 0; this.lp = [P.x + P.vx * .25, P.z + P.vz * .25, P.y]; } else this.lost += dt; }
    // more than one of you: now and then he changes his mind about who it is going to be
    if (T.length > 1 && (e === 3 || e === 10 || e === 12) && (this.swT = (this.swT || rnd(4, 8)) - dt) <= 0) { this.swT = rnd(4.5, 9); const L = T.filter(q => q !== P && hypot(q.x - z.x, q.z - z.z) < 24 && Math.abs(q.y - z.y) < 3 && this.los(q, this.who(q.id).eye)); if (L.length && Math.random() < .55) { this.notice(L[Math.random() * L.length | 0]); return; } }
    if (e === 3) { this.bu = (this.bu || 0) - dt; if (this.bu <= 0) { const k = Math.random(); this.bu = rnd(4, 7); if (P && this.vis && d > 9) { if (k < .14) { this.stT = rnd(.7, 1.4); this.set(10); } else if (k < .22) { this.wk = rnd(1.6, 3); this.set(12); } } } }
    else if (e === 10) { // not a step. He looks at you, and his head goes over
      stand(); turn(4); const away = w && Math.abs(angd(w.yaw, face + Math.PI)) > 1.35; this.aw2 = away && this.vis ? (this.aw2 || 0) + dt : 0; if (d < 3.4 && lev && this.vis || this.aw2 > .7 && this.et > .8) this.set(11); else if (this.et > this.stT) { this.wk = rnd(3, 6.5); if (this.vis) this.set(Math.random() < .68 ? 11 : 12); else this.shadow(); } }
    else if (e === 11) { stand(); turn(5.5); if (this.et > .82) { this.set(3); z.stuck = 0; z.lx = z.x; z.lz = z.z; } }
    else if (e === 12 || e === 13) {
      if (e === 13 && !this.vis && (this.smT -= dt) <= 0) { this.smT = 1.4; if (d < 34) this.lp = [P.x + P.vx * .8, P.z + P.vz * .8, P.y]; } // he knows roughly which way you went
      if (d < 2.35 && lev && off < .8 && this.acd <= 0 && this.vis && World.clearLine(z.x, z.z, P.x, P.z, z.y, P.y)) { this.set(this.grc <= 0 && !P.top ? 4 : 1); return; }
      const [x, y2, h] = this.lp || [P.x, P.z, P.y]; let l = 9; if (d < 1.4 && lev) { turn(4); stand(); } else l = this.steer(this.vis ? P.id : 'enfl', x, y2, h, (e === 13 ? (this.vis || d < 10 ? 4.4 : 6.6) : 3.4) * slow, dt, 3); if (l < .9 && !this.vis) this.lost += dt * 3;
      if (wedged(1.8, .4)) { this.quiet(1); return; } if (e === 13) { if (this.vis && d < 19 && this.et > .6) { if (w && Math.abs(angd(w.yaw, face + Math.PI)) < ENFT.face && this.st - (this.scr ?? -99) > 11) this.notice(P); /* face to face again: the strings, the shout */ else if (d < 7 || Math.random() < .55) this.set(11); else { this.stT = rnd(.9, 2.4); this.set(10); } } else if (this.et > this.wk || this.lost > 7) this.quiet(1); }
      else if (this.vis && (this.et > this.wk || d < 4.5 && this.et > 1.2)) { if (Math.random() < .7 || d < 6) this.set(11); else { this.stT = rnd(.8, 2); this.set(10); } } else if (this.lost > 3) this.quiet(1); }
    else if ((e === 0 || e === 8) && !this.home) { // nobody in sight. He does not give up: a moment ago he had you, or it has been quiet for too long
      this.lone = (this.lone || 0) + dt; const hot = this.st - this.ltT < 15; if (this.st > this.fk && this.st > (this.rest || 0) && (hot || this.lone > 6) && this.st > 6) { this.fk = this.st + .8; const q = hot && T.find(q => String(q.id) === String(this.ltg)) || T[Math.random() * T.length | 0]; if (q && this.cut(q)) this.lone = 0; } return; }
    this.lone = 0;
  };
  // others get out of his way, should any be about
  { const h0 = G.hostTick; G.hostTick = function (dt) { h0.call(this, dt); const b = E.z; if (E.s === 3 && b) for (const q of this.zs) { if (q.enf || q.st !== 1) continue; const dx = q.x - b.x, dz = q.z - b.z, d = hypot(dx, dz) || .01; if (d > 3.6 || Math.abs(q.y - b.y) > 1.5) continue; const p = { x: q.x + dx / d * (3.6 - d) * 2.4 * dt, z: q.z + dz / d * (3.6 - d) * 2.4 * dt }; World.push(p, .36, q.y); q.x = p.x; q.z = p.z; } }; }
  // ---- guests: when he turns up somewhere else he must not slide there ----
  { const i0 = E.in; E.in = function (s, now) { const n = this.buf.length; i0.call(this, s, now); const b = this.buf, m = b.length; if (m > 1 && m >= n) { const p = b[m - 2], q = b[m - 1]; if (hypot(p[1] - q[1], p[2] - q[2]) > 3.2) { this.buf = [q]; if (this.z) { this.z.x = this.z.px = q[1]; this.z.z = this.z.pz = q[2]; this.z.y = World.H(q[1], q[2], this.z.ty); } } } }; }
  // ---- the grip: mash your way out. On the caught player's own device, so the lag never costs you a press ----
  E.part = function () { return clamp(this.m + clamp(this.gd / (this.need || 1), 0, 1), 0, 1); };
  E.taps = 0; { const t0 = In.tstart; In.tstart = function (t) { if (E.held && G.mode === 'play') E.taps++; return t0.call(this, t); }; } // on glass every tap counts, wherever it lands: nobody looks for a small button now
  E.fight = function (dt, p) {
    const g = G, touch = In.mode === 'touch', n = touch ? Math.max(this.taps, p.use || p.melee ? 1 : 0) : (p.use ? 1 : 0) + (p.melee ? 1 : 0); this.taps = 0; this.mc = Math.min(2, (this.mc === undefined ? 2 : this.mc) + dt * 10.5); if (this.et > this.gT) return; // too late
    for (let i = 0; i < n && this.mc >= 1; i++) { this.mc--; this.m += this.pull(g.round); g.shake = Math.max(g.shake, .6); g.kick[0] += rnd(-.03, .03); Snd.play('enftug'); }
    this.m -= .12 * dt; if ((this.jk = (this.jk === undefined ? 1 : this.jk) - dt) <= 0) { this.jk = rnd(1.05, 1.5); this.m -= .07; g.shake = Math.max(g.shake, .8); g.kick[0] += rnd(-.06, .06); } this.m = clamp(this.m, 0, 1);
    if (this.part() >= 1 && !this.sent) { this.sent = 1; if (g.host) this.loose(); else Net.ev('enffree', 0); }
  };
  { const t0 = E.tick; E.tick = function (dt) { const h = this.held; t0.call(this, dt); const P = G.P; if (this.held && !h) { this.m = 0; this.taps = 0; this.mc = 2; this.jk = 1; this.sent = 0; } if (h && !this.held && P && !P.dead && !P.down && this.s) { P.hp = Math.max(15, Math.round(Math.min(P.hp, G.maxHp() * this.hurts))); P.hurtT = 0; } this.pulse(dt); }; }
  // a teammate with a knife: three good cuts and he lets go
  { const h0 = E.hurt; E.hurt = function (z, dmg, by, o) { if (this.s === 3 && this.gr !== null && o && o.k === 'fist' && String(by) !== String(this.gr) && dmg > 0 && !z.dying) this.gd += this.need * .30; h0.call(this, z, dmg, by, o); }; }
  // ---- your own heart, when he is close. The nearer he is the faster it goes, and it is all you hear of him when he comes quietly ----
  E.beat = function () { const P = G.P, z = this.z; if (this.s !== 3 || !z || !P || P.dead || P.down || G.over || this.es === 7 || z.dying) return 0; const d = hypot(z.x - P.x, z.z - P.z, (z.y - P.y) * 1.6); return d > 23 ? 0 : this.mine() ? 1 : .12 + .88 * smooth(23, 3.5, d); };
  E.pulse = function (dt) { const k = this.beat(); this.hbK = damp(this.hbK || 0, k, k > (this.hbK || 0) ? 5 : 2, dt); if (this.hbK < .06) { this.hb = 0; return; } if ((this.hb -= dt) <= 0) { this.hb = lerp(1.12, .37, this.hbK); this.hbN = (this.hbN || 0) + 1; Snd.play('enfheart', null, null, this.hbK); } };
  { const p0 = Snd.play; Snd.play = function (k, ...a) { if (k === 'heart' && E.hbK > .1) return; return p0.call(this, k, ...a); }; let last = -1; const t0 = E.tick; E.tick = function (dt) { t0.call(this, dt); const e = this.s === 3 ? this.es : -1; if (e !== last) { if ((e === 11 || e === 2) && this.z) Snd.play('enfrev', this.z.x, this.z.z); if (e === 11 && this.z) this.near(.3); last = e; } }; }
  // both sounds are worked out here, beat by beat, the way his saw is
  const SR = 22050, BK = {}; E.bakeHeart = () => { if (BK.h) return BK.h; const N = SR * .52 | 0, o = new Float32Array(N), R = seeded(77), hit = (t0, g, f0, f1, len) => { let ph = 0, lp = 0; const a = t0 * SR | 0, n = len * SR | 0; for (let i = 0; i < n && a + i < N; i++) { const u = i / n, f = f1 + (f0 - f1) * Math.exp(-u * 5), e = Math.min(1, i / 90) * Math.exp(-u * 5.2) * (1 - u); ph += TAU * f / SR; lp += ((R() * 2 - 1) - lp) * .07; o[a + i] += g * e * (Math.sin(ph) + .80 * Math.sin(ph * 2 + .4) + .72 * Math.sin(ph * 3 + 1) + .46 * Math.sin(ph * 5) + .20 * Math.sin(ph * 8) + lp * 2.2 * Math.exp(-u * 9)); } }; // the notes above the thud are what a tablet can play of it
    hit(.004, 1, 92, 47, .24); hit(.205, .74, 104, 56, .20); return BK.h = norm(o, 1.7); };
  E.bakeRev = () => { if (BK.r) return BK.r; const N = SR * 1.25 | 0, o = new Float32Array(N), R = seeded(4113), hz = t => t < .30 ? 30 + 120 * smooth(.02, .20, t) : t < .46 ? 150 - 85 * smooth(.30, .44, t) : 65 + 150 * smooth(.46, .74, t) - 25 * smooth(1.0, 1.25, t), am = t => (t < .46 ? .72 * smooth(0, .06, t) * (1 - .45 * smooth(.32, .44, t)) : .40 + .60 * smooth(.46, .60, t)) * (1 - smooth(1.02, 1.24, t)); let ph = 0, k = 0, ch = 0, a = 0, b = 0;
    const bang = (at, g, hot) => { const L = SR * (hot ? .016 : .034) | 0, p = R() * .6, w1 = TAU * lerp(96, 230, hot) / SR, w2 = TAU * lerp(260, 640, hot) / SR, w3 = TAU * lerp(720, 1500, hot) / SR; let lp = 0; for (let i = 0; i < L && at + i < N; i++) { const e = Math.exp(-i / L * 4.6), n = R() * 2 - 1; lp += (n - lp) * lerp(.35, .6, hot); o[at + i] += g * e * (Math.sin(w1 * i) + .6 * Math.sin(w2 * i + p) + .34 * Math.sin(w3 * i) * e + lp * 1.4 * e); } };
    for (let i = 0; i < N; i++) { const t = i / SR, f = hz(t), hot = clamp((f - 40) / 150, 0, 1), g = am(t); ph += f / SR; if (ph >= k + 1) { k++; bang(i, g * (.75 + R() * .5) * (k % 2 ? 1 : .8), hot); } ch += TAU * f * 9.7 / SR; const n = R() * 2 - 1; a += (n - a) * .55; b += (a - b) * .28; o[i] += g * hot * (Math.sin(ch + 1.5 * Math.sin(ch * .031)) * .22 + (a - b) * (.85 + .6 * Math.sin(ph * TAU * .5))); } // links singing over the bar as it comes up
    return BK.r = norm(o, 1.35); };
  const norm = (o, d) => { let m = 0, dc = 0; const N = o.length; for (let i = 0; i < N; i++) { o[i] = Math.tanh(o[i] * d); dc += o[i] / N; } for (let i = 0; i < N; i++) { o[i] -= dc; m = Math.max(m, Math.abs(o[i])); } for (let i = 0; i < N; i++) { o[i] *= .92 / m; if (i > N - 300) o[i] *= (N - i) / 300; } return o; };
  const put = (s, o, t, make, key, rate = 1) => { const a = s.ac; let B = BK[key + 'b']; if (!B || BK.ac !== a) { const d = make(); B = BK[key + 'b'] = a.createBuffer(1, d.length, SR); B.getChannelData(0).set(d); BK.ac = a; } const q = a.createBufferSource(); q.buffer = B; q.playbackRate.value = rate; q.connect(o); q.start(t); };
  Object.assign(FX, { enfheart(s, t, at, p = .5) { put(s, at(.22 + .95 * p, 0), t, E.bakeHeart, 'h', .94 + .12 * p); }, enfrev(s, t, at) { put(s, at(1.25, .5, .28), t, E.bakeRev, 'r', .97 + Math.random() * .06); } });
  Object.assign(Snd.MIX, { enfheart: [1, 0, 1, .2], enfrev: [1, .5, .28, .5] });
  // ---- the lamps he walks under. Each one goes by itself: out, half on, a flash too bright ----
  if (typeof Lamps !== 'undefined' && Lamps.frame) { const f0 = Lamps.frame, own = [], S = []; Lamps.frame = function (R, t) {
    const b = E.z; if (!E.s || !b || G.mode === 'menu' || !(E.k > .02) || E.s === 6) return f0.call(this, R, t); let n = 0; const hot = E.s === 3 && (E.es === 11 || E.es === 3) ? 1 : 0;
    for (const q of World.lamps) { const d = hypot(q.x - b.x, q.z - b.z); if (d > 13) continue; const k = smooth(13, 4.5, d), T = t * (hot ? 13 : 8), i = Math.floor(T), h = v => { const r = hash2(v, q.x * 9 | 0, 6 + (q.z * 5 | 0)); return r < .40 ? .03 : r < .58 ? .4 : r < .88 ? 1.5 : 3; }, m = lerp(1, lerp(h(i), h(i + 1), smooth(.72, 1, T - i)), k), c = own[n] ||= [0, 0, 0]; for (let j = 0; j < 3; j++) c[j] = q.c[j] * m; S[n * 2] = q; S[n * 2 + 1] = q.c; q.c = c; n++; }
    try { f0.call(this, R, t); } finally { for (let i = 0; i < n; i++) S[i * 2].c = S[i * 2 + 1]; } }; }
}
