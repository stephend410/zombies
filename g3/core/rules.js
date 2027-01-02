// Rules that sit on top of everything else: how a board comes off a window, zombies from every side, the end of One Shot, and small counters for the screens.
// ---- a guest and the host both know which board is being pulled, by whom and how far along it is: w.pull = { b, z, t, T, k, s }. See G.grip for the hands ----
LVCOST[1] = 10000; LVCOST[2] = 15000; // 5,000, 10,000, 15,000
{ const o0 = {}; for (const k of ['start', 'tick', 'spawn']) o0[k] = G[k]; const m1 = M.id(), GRAB = .28, LOOSE = .72, dirU = w => w.b ? 1 : -1;
  FX.boardpull ||= (s, t, at) => { const o = at(.45, .3); for (let i = 0; i < 9; i++) s.noise(o, t + i * .055 + Math.random() * .03, .05, 380 + Math.random() * 500, .8, 'bandpass', 240, 9); s.tone(o, t, .5, 70, .35, 'sawtooth', 96, .1); };
  FX.boardsnap ||= (s, t, at) => { const o = at(.8, .3); s.noise(o, t, .035, 2600, 1.2, 'bandpass', 900, 2); s.noise(o, t + .01, .16, 700, .9, 'lowpass', 160); s.tone(o, t, .10, 170, .8, 'triangle', 60); };
  FX.shotend ||= (s, t, at) => { const o = at(.5, .4); s.tone(o, t, .28, 520, .5, 'triangle', 170, .01); s.tone(o, t + .16, .5, 260, .5, 'triangle', 82, .01); s.noise(o, t + .1, .4, 500, .4, 'lowpass', 90); };
  Object.assign(G, {
    bdOff: [], glS: 0, tmH: 0,
    start() { for (const s of World.spawns) s.used = 0; /* the clock starts at 0 again: a time from the last game kept that window or patch of ground shut for as long as that game had lasted */ for (const w of World.wins) { w.pull = null; w.put = w.fx = -9; } this.kBang = this.kbT = -9; this.bdOff = []; this.glS = 0; this.tmH = 0; o0.start.call(this); },
    // ---- counters the screens ask for ----
    left3() { const al = typeof altLeft === 'function' ? altLeft().length : 0, hd = this.hds && this.hds.length ? this.hds.filter(h => h.n < HDN).length : typeof HDAT === 'function' ? HDAT().length : 0; return { altars: al, heads: hd }; },
    played() { return Math.max(0, this.host ? this.t : Math.max(this.t, this.tmH + this.t)); }, // seconds of this game, the pauses left out. Somebody who joins late gets the host's clock
    // ---- which way the next one comes from: not where most of them already are ----
    spread(x, z, P) { if (this.round < 6 || this.back > 0) return 0; const a = Math.atan2(x - P.x, z - P.z); let n = 0; for (const q of this.zs) { const dx = q.x - P.x, dz = q.z - P.z; if (dx * dx + dz * dz < 1600 && Math.abs(angd(a, Math.atan2(dx, dz))) < .8) n++; } return Math.min(240, n * 17); },
    spawn() {
      const n = this.zid, ok = o0.spawn.call(this); if (!ok || this.zid === n) return ok; const z = this.zs[this.zs.length - 1]; if (!z || z.id !== n) return ok; if (!z.b && z.spd >= 3.7) z.spd += this.runFor(this.round);
      if (z.w >= 0) { const o = this.zs.find(q => q !== z && q.w === z.w && (q.st === 6 || q.st === 7)); if (o) { const s = (o.lat || .01) > 0 ? 1 : -1; z.lat = z.laT = -s * .42; if (o.st === 6) o.laT = s * .42; } else z.lat *= .6; } return ok;
    },
    // ---- at the window. 6: outside, taking the boards off one by one, 7: over the sill ----
    atWin(z, dt, T) {
      const w = World.wins[z.w]; if (!w) { z.st = 1; return; } const put = (d, dy = 0) => { z.x = w.x + w.a * d + w.b * z.lat; z.z = w.z + w.b * d + w.a * z.lat; z.y = w.y + dy; }; z.yaw = w.yaw; z.cs = 0; const id = z.id % 1296;
      if (z.st === 6) {
        z.up = Math.min(1, (z.up || 0) + dt / 1.3); if (z.up < 1) { put(z.dp, -1.85 * (1 - smooth(0, 1, z.up))); return; } if (z.laT !== undefined) { const e = z.laT - z.lat; z.lat += clamp(e, -dt * .6, dt * .6); if (Math.abs(e) > .02) z.cs = .5; } if (z.dp > .62) { z.dp = Math.max(.62, z.dp - dt * Math.min(2.2, z.spd * .7)); z.cs = 1.2; put(z.dp); return; } put(z.dp);
        if (w.bd > 0) {
          const p = w.pull; if (p && p.z === id) { p.t += dt / p.T; this.bdStep(w, p); if (p.t >= 1) { w.bd--; w.hit = 1; z.rest = rnd(.10, .24) + Math.max(0, .34 - this.round * .03); Net.ev('bd', w.n); this.plankFx(w); } return; }
          z.rest = (z.rest ?? rnd(.05, .3)) - dt; z.swC = (z.swC ?? 1) - dt;
          if (z.swH > 0) { z.swH -= dt; if (z.swH <= 0) { const q = this.winReach(w, T); if (q) this.strike(q, z, 25 + Math.min(30, this.round * 2)); } return; }
          if (w.bd < 4 && z.swC <= 0 && this.winReach(w, T)) { z.swC = 2.2; z.swH = .22; this.winSwing(z); Net.ev('bdsw', id); return; }
          if (!p && z.rest <= 0 && dt > 0) { const s = Math.random() < .5 ? -1 : 1, t = Math.max(.62, 1.12 - this.round * .035) * rnd(.92, 1.1); this.bdPull(w, id, t, s); Net.ev('bdp', [w.n, id, Math.round(t * 100), s]); } return;
        }
        if (this.zs.some(q => q !== z && q.st === 7 && q.w === z.w)) return; z.st = 7; z.t = 0; z.tc = z.run ? 1.15 : 1.6; Snd.play('climb', z.x, z.z); return;
      }
      const k = Math.min(1, z.t / z.tc); put(lerp(.62, -.85, smooth(.30, .92, k)), .50 * smooth(0, .36, k) * (1 - smooth(.72, 1, k))); if (k >= 1) { z.st = 1; z.t = 0; z.stuck = 0; z.lx = z.x; z.lz = z.z; z.dx = z.dz = 0; z.y = w.y; }
    },
    winSwing(z) { z.swT = this.t; z.t = .1; Snd.play('zattack', z.x, z.z); },
    winReach(w, T) { for (const q of T) if (hypot(q.x - w.x + w.a * .5, q.z - w.z + w.b * .5) < 1.05 && Math.abs(q.y - w.y) < 1) return q; return null; },
    bdPull(w, id, T, s) { w.pull = { b: w.bd - 1, z: id, t: 0, T, k: 0, s, sn: 0 }; },
    bdStep(w, p) { p.k = p.t < GRAB ? 0 : p.t < LOOSE ? 1 : 2; if (p.k && !p.sn) { p.sn = 1; Snd.play('boardpull', w.x, w.z); } if (p.k === 2 && p.sn < 2) { p.sn = 2; const [x, y, z] = this.bdPt(w, p.b, p.s * .95, 0, -.03); this.chips(w, x, y, z, 5); } if (p.k === 1 && Math.random() < .10) this.dust(w.x - w.a * .1 + w.b * rnd(-.8, .8), w.y + WINB + PLANKS[p.b][0] - .1, w.z - w.b * .1 + w.a * rnd(-.8, .8), .22); },
    chips(w, x, y, z, n) { for (let i = 0; i < n; i++) this.parts.push({ k: 6, x, y, z, s: rnd(.010, .032), c: i % 3 ? [.34, .22, .12] : [.52, .38, .22], a: 1, t: 0, l: rnd(.5, .9), vx: -w.a * rnd(.3, 2.4) + rnd(-.8, .8), vy: rnd(.2, 2.2), vz: -w.b * rnd(.3, 2.4) + rnd(-.8, .8), g: 9, r: rnd(TAU) }); },
    // where board i of window w is right now. Local x runs to the right of the one who pulls, local z points at him
    bdMat(w, i, o) {
      let x = 0, y = w.y + WINB + PLANKS[i][0], z = -.035, ry = 0, rx = 0, rz = PLANKS[i][1] + (hash2(w.n, i, 3) - .5) * .12, p = w.pull; const T = this.t;
      if (p && p.b === i && p.t > GRAB) { const k = clamp((p.t - GRAB) / (LOOSE - GRAB), 0, 1), q = smooth(LOOSE, 1, p.t), h = Math.pow(Math.abs(Math.sin(k * Math.PI * 2.5)), .7) * (.35 + .65 * k), j = (1 - q * .6) * k; // two and a half heaves, each harder than the last, then one end lets go
        z -= h * .05 + .02 * j; ry = p.s * h * .085; rx = h * .26; rz += Math.sin(T * 47) * .016 * j - p.s * (h * .03 + k * .05); y += Math.sin(T * 61) * .008 * j - h * .02;
        if (q > 0) { const a = -p.s * q * (.62 + .10 * Math.sin(p.t * 26)), c = Math.cos(a), s = Math.sin(a), n = -p.s * .98; x = n - n * c; y += -n * s; rz += a; ry += p.s * q * .20; z -= q * .10; } } // it hangs from the other nail and swings
      else if (w.put !== undefined && i === w.bd - 1 && T - w.put < .2) { const u = 1 - (T - w.put) / .2; z -= u * u * .38; y -= u * u * .22; rz += u * .30; } else if (i === w.bd - 1 && w.hit > 0) { z += Math.sin(T * 70) * .016 * w.hit; rz += Math.sin(T * 53) * .02 * w.hit; }
      return M.trs(o, w.x + w.a * z + w.b * x, y, w.z + w.b * z - w.a * x, w.yaw + ry, rx, rz);
    },
    bdPt(w, i, u, v, d) { return M.pt(this.bdMat(w, i, m1), u, v, d); },
    // for the arms: both hands on the board that z is pulling, in the world, or null
    grip(z) { const w = z.w >= 0 && World.wins[z.w], p = w && w.pull; if (!p || p.z !== z.id % 1296 || p.b >= BOARDS || p.b < 0) return null; const lat = (z.x - w.x) * w.b + (z.z - w.z) * w.a, u = clamp(lat * dirU(w), -.5, .5), m = this.bdMat(w, p.b, m1); return { l: M.pt(m, u - .25, .07, .035), r: M.pt(m, u + .25, .07, .035), t: p.t, k: p.k, b: p.b, s: p.s }; },
    // a board comes off (or goes on: up). w.bd already counts without it
    plankFx(w, up) {
      if (up) { w.put = this.t; if (!this.host) w.fx = this.t + .5; if (w.pull) { w.pull.b = w.bd - 1; w.pull.t = Math.min(w.pull.t, GRAB); w.pull.sn = 0; } const y = w.y + WINB + PLANKS[clamp(w.bd - 1, 0, BOARDS - 1)][0]; Snd.play('hammer', w.x, w.z); this.chips(w, w.x - w.a * .1, y, w.z - w.b * .1, 4); this.dust(w.x - w.a * .1, y, w.z - w.b * .1, .4); return; }
      const i = clamp(w.bd, 0, BOARDS - 1), p = w.pull; if (p) { p.b = i; p.t = .999; const z = this.zs.find(z => z.id % 1296 === p.z); if (z) { z.t = 0; z.tkT = this.t; } } const c = this.bdPt(w, i, 0, 0, 0), s = p ? p.s : Math.random() < .5 ? -1 : 1, q = p ? 1 : 0; w.pull = null; Snd.play('boardsnap', w.x, w.z);
      this.bdOff.push({ x: c[0], y: c[1], z: c[2], vx: -w.a * rnd(.7, 1.3) + w.b * s * rnd(0, .3), vy: rnd(.1, .5), vz: -w.b * rnd(.7, 1.3) + w.a * s * dirU(w) * rnd(0, .3), ry: w.yaw + s * q * .2, rx: 0, rz: PLANKS[i][1] - s * q * .67, vr: s * rnd(.2, .9), wx: rnd(2.2, 3.4), y0: w.y, e: rnd(-.35, .35), t: 0, on: 0 }); if (this.bdOff.length > 16) this.bdOff.shift();
      const e = this.bdOff[this.bdOff.length - 1]; this.chips(w, c[0] - w.b * s * .9, c[1], c[2] + w.a * s * .9, 9); this.dust(e.x, e.y, e.z, .5);
    },
    wnTick(dt) {
      for (const w of World.wins) { const p = w.pull; if (!p) continue; if (!this.zs.some(z => z.id % 1296 === p.z && z.st === 6)) { w.pull = null; w.hit = .7; continue; } if (!this.host) { p.t = Math.min(.995, p.t + dt / p.T); this.bdStep(w, p); if ((p.o = (p.o || 0) + dt) > p.T + 1) w.pull = null; } }
      for (const q of this.bdOff) { q.t += dt; if (q.on) continue; q.vy -= 12 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.ry += q.vr * dt; q.rz = damp(q.rz, 0, 3.2, dt); q.rx = Math.min(Math.PI / 2, q.rx + q.wx * dt); const low = q.y0 + .03 + Math.abs(Math.cos(q.rx)) * .09 + Math.abs(Math.sin(q.rz)) * .9 * Math.cos(q.rx) ; if (q.y < low) { q.y = low; if (q.vy < -1.6 && !q.bn) { q.bn = 1; q.vy *= -.22; q.vx *= .5; q.vz *= .5; Snd.play('plank', q.x, q.z); this.dust(q.x, q.y0, q.z, .5); } else q.vy = Math.max(0, q.vy); q.wx += dt * 16; q.vx *= .9; q.vz *= .9; if (q.rx >= Math.PI / 2) { q.y = q.y0 + .028; q.rz = 0; q.on = 1; } } }
      if (this.bdOff.length && this.bdOff[0].t > 11) this.bdOff = this.bdOff.filter(q => q.t <= 11);
    },
    bdDraw(w, R) { for (let i = 0; i < w.bd; i++) R.draw(View.plank, this.bdMat(w, i, M.id())); return 0; },
    // ---- One Shot says when it is about to end and when it has: suddenly needing many bullets must not feel like a broken gun ----
    tick(dt) {
      o0.tick.call(this, dt); this.wnTick(dt); if (this.over) { this.glS = 0; return; } const l = (this.fx.glass || 0) - this.t; if (l > 0) { const s = Math.ceil(l); if (s < 4 && this.glS !== s) Snd.play('tick'); this.glS = s; } else if (this.glS) { this.glS = 0; Snd.play('shotend'); this.glE = this.t; this.msg = { a: 'One Shot is over', b: 'Zombies take normal damage again', t: 2.6 }; }
    },
  });
  // ---- co-op ----
  const h0 = Net.handle, p0 = Net.push, r0 = Net.recv; Object.assign(Net, {
    handle(q, k, d) { if (k === 'bdp') { if (!this.playing || this.isHost || !Array.isArray(d) || !d.every(Number.isFinite)) return; const w = World.wins[d[0]]; if (w && w.bd > 0) G.bdPull(w, d[1], clamp(d[2] / 100, .4, 2), d[3] < 0 ? -1 : 1); return; } if (k === 'bdsw') { const z = this.playing && !this.isHost && G.zs.find(z => z.id % 1296 === d); if (z) G.winSwing(z); return; } h0.call(this, q, k, d); },
    push(f) { const r = this.room; if (!r) return p0.call(this, f); this.room = { presence: s => { s.tm = s.p && this.isHost ? Math.round(G.t) : 0; return r.presence(s); } }; try { p0.call(this, f); } finally { this.room = r; } },
    recv(id, s, by, now) { r0.call(this, id, s, by, now); if (s && id === this.hostId && !this.isHost && this.playing && s.tm > 0 && Math.abs(s.tm - G.t - G.tmH) > 3) G.tmH = Math.max(0, s.tm - G.t); },
  });
  // ---- boards on the ground ----
  const q0 = View.quest; View.quest = function (dt, t) { q0.call(this, dt, t); const e = this.cam.eye; for (const q of G.bdOff) { if (hypot(q.x - e[0], q.z - e[2]) > 40) continue; const k = q.t > 10 ? (q.t - 10) * .08 : 0; this.R.draw(this.plank, M.trs(M.id(), q.x, q.y - k, q.z, q.ry, q.rx, q.rz)); } };
}
