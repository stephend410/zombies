// The dungeon. Whoever the Enforcer does not let go of no longer dies on the spot: everything goes black, there is the saw, and boots, and something dragged over stone, and then a cell in the Cellar.
// Your guns lie on the table outside. A teammate can hold the gate open from there, or you work a bar loose yourself. If nobody has managed it when the time is up, he comes back.
// Every device keeps its own prisoner. The others read it in what he sends out about himself (s.jl: seconds left + 1, and 100 on top while his guns are still on the table).
const JL = {
  T: 60, DRAG: 5.4, me: null, shut: 1, opT: 9, bk: 0, hold: 0, table: [-51.2, -21.45], gate: [-49.4, -20], bed: [-47.3, -19.6], fx: 0,
  fresh() { this.me = null; this.bk = 0; this.hold = 0; this.opT = 9; this.set(1); if (G.P) G.P.nog = 0; },
  mates() { return Net.others().filter(q => q.jl > 0 && !q.dead && !q.down); },
  name(q) { return q.name || 'Your teammate'; },
  // nobody is up and free but the ones in here
  alone() { return !Net.others().some(q => !q.dead && !q.down && !(q.jl > 0)); },
  need() { return this.alone() ? 12 : 22; },
  inside(x, z) { const c = CLR.CELL[0]; return x > c[0] - .3 && x < c[2] && z > c[1] && z < c[3]; },
  // the gate, for feet and for the paths of the dead
  set(v) { const W = World, g = CLR.GATE; this.shut = v; g.x = v ? -48.97 : 999; if (!W.solids.includes(g)) return; const [a, b, c, d] = CLR.CELL[0]; for (let z = b; z < d; z++) for (let x = a - 1; x < c; x++) { const k = W.ci(x + .5, z + .5); if (k < 0) continue; W.obs[k] = 0; for (const o of W.solids) if (Math.abs(o.x - x) < 6 && Math.abs(o.z - z) < 6 && W.oD(o, x + .5, z + .5)[0] < .5) { W.obs[k] = 1; break; } } W.renav(); G.flows && G.flows.clear(); },
  // ---- on the caught player's own device
  take() { const P = G.P; if (this.me || P.dead) return; ENF.held = 0; this.me = { t: 0, left: this.T, bar: 0, in: 0, ck: 0, w: 0 }; P.nog = 1; P.down = false; P.rl = P.ads = P.draw = P.shU = P.burst = P.sl = P.ml = P.nadeT = P.use = P.rv = 0; P.vlt = null; P.kiln = null; P.sprint = P.crouch = false; P.next = undefined; if (P.tc) P.tc = null; Snd.play('jldrag'); Net.ev('jail', 0); this.lock(); },
  lock() { const i = DOORS.findIndex(d => d.g === 'cellar'); if (i >= 0 && !World.doorOpen[i]) World.openDoor(i); this.set(1); this.opT = 0; if (!this.me && this.inside(G.P.x, G.P.z) && G.P.y < 1.5) { G.P.x = -50.3; } if (G.host) for (const z of G.zs) if (this.inside(z.x, z.z) && z.y < 1.5) { z.x = -50.4; z.lx = z.x; } },
  open(own) { Net.ev('jailo', own ? 1 : 0); this.opened(own); },
  opened(own) { if (this.shut) Snd.play('jlgate', ...this.gate); this.set(0); this.opT = 0; if (this.me && this.me.in) this.free(own); },
  free(own) { const P = G.P; this.me = null; P.inv = Math.max(P.inv, 2.5); G.msg = { a: own ? 'The gate gives' : 'You are out', b: 'Your guns are on the table outside', t: 4.5 }; },
  arm() { const P = G.P; if (!P.nog) return; P.nog = 0; G.takeDrop('ammo', false); for (const w of P.guns) w.mag = G.magOf ? G.magOf(w) : w.mag; P.sw = .4; Snd.play('swap'); G.msg = { a: 'You have your guns back', b: 'Fully loaded', t: 3 }; },
  late() { const P = G.P; this.me = null; this.bk = 1.5; P.nog = 0; P.inv = 0; Snd.play('enfrev'); Snd.play('enfend'); Net.ev('jailo', 2); this.set(0); this.opT = 0; G.goDown(); G.msg = { a: 'He came back', b: Net.count() ? 'The gate is open. Hang on for help' : '', t: 4.5 }; },
  // each frame, everywhere
  tick(dt) {
    const P = G.P, m = this.me; this.bk = Math.max(0, this.bk - dt); this.opT += dt; if (!P) return; if (P.dead && (m || P.nog)) { this.me = null; P.nog = 0; }
    CLR.gt = damp(CLR.gt, this.shut ? 0 : 1, this.shut ? 14 : 3.2, dt);
    if (!m) { if (this.opT > 2.5) { if (!this.shut && this.mates().length) this.lock(); /* somebody who joined late */ else if (this.shut && this.inside(P.x, P.z) && P.y < 1.5) this.set(0); } return; }
    m.t += dt; P.inv = Math.max(P.inv, .3); if (!m.in && m.t > .8) { m.in = 1; const n = Net.others().filter(q => q.jl > 0).length; P.x = this.bed[0]; P.z = this.bed[1] - n * .55; P.y = 0; P.vx = P.vz = P.vy = 0; P.gnd = true; P.good = null; P.yaw = Math.PI / 2 - .35; P.pitch = .1; P.hp = G.maxHp(); P.hurtT = 0; ENF.blk = 0; } if (m.t < this.DRAG) { P.vx = P.vz = 0; return; } if (!m.w) { m.w = 1; G.msg = { a: 'He took your guns', b: Net.count() && !this.alone() ? 'Your teammates can open the gate. Or work a bar loose' : 'Work a bar loose before he comes back', t: 5 }; }
    const l0 = m.left; m.left -= dt; for (const [s, k] of [[13, 'enfrev'], [9, 'jlstep'], [7.6, 'jlstep'], [6.4, 'jlstep'], [5.2, 'enfrev'], [4.4, 'jlstep'], [3.4, 'jlstep'], [2.6, 'jlstep'], [1.9, 'jlstep'], [1.2, 'enfrev']]) if (l0 > s && m.left <= s) Snd.play(k, -59.5 + (13 - s) * .8, -19); if (m.left <= 0) this.late();
  },
  // working at something: held down, it goes on; let go, and it stays where it was (the bar) or falls back (the gate from outside)
  work(n, d, dt) {
    const P = G.P, m = this.me; if (n.jl === 1) { if (!m) return; if (d) { m.bar += dt / this.need(); if ((m.ck -= dt) <= 0) { m.ck = .62 + Math.random() * .2; Snd.play('jlclank', -49, -20); G.shake = Math.max(G.shake, .22); G.dust(-48.9, 2.6, -20.4, .4); } if (m.bar >= 1) { this.fx = 0; this.open(1); } } this.fx = m ? m.bar : 0; return; }
    this.hold = d ? this.hold + dt / 2.6 : Math.max(0, this.hold - dt * 2); this.fx = this.hold; if (d && (this.ck = (this.ck || 0) - dt) <= 0) { this.ck = .55; Snd.play('jlclank', ...this.gate); } if (this.hold >= 1) { this.hold = 0; this.open(0); P.use = 0; G.pay && G.pay(200); } },
};
{ const g = {}; for (const k of ['start', 'tick', 'hurt', 'near', 'useTick', 'gunTick', 'playerTick', 'goDown', 'respawn', 'targets', 'spawn', 'reload', 'near']) g[k] = G[k];
  ENF.die = (d0 => function () { if (G.over || G.P.dead || typeof CLR === 'undefined') return d0.call(this); JL.take(); })(ENF.die);
  const NONE = new Proxy({}, { get: () => 0, set: () => true });
  Object.assign(G, {
    start(...a) { const r = g.start.apply(this, a); JL.fresh(); return r; },
    respawn(...a) { const r = g.respawn.apply(this, a); JL.me = null; this.P.nog = 0; return r; },
    tick(dt) { g.tick.call(this, dt); JL.tick(dt); },
    hurt(...a) { if (JL.me) return; return g.hurt.apply(this, a); },
    goDown(...a) { JL.me = null; this.P.nog = 0; return g.goDown.apply(this, a); },
    reload(...a) { if (this.P.nog) return; return g.reload.apply(this, a); },
    // the dead leave a prisoner alone. When there is nobody else, two of them come and wait at the bars
    targets() { const T = g.targets.call(this), J = new Set(JL.mates().map(q => String(q.id))); if (JL.me) J.add(String(Net.me)); if (!J.size) return T; const L = T.filter(q => !J.has(String(q.id))); if (!L.length && this.host && this.jlHot()) L.push({ id: 'jail', x: -50.2, z: -20, y: 0, vx: 0, vz: 0, px: 1 }); return L; },
    jlHot() { return JL.me ? JL.me.bar > .3 : JL.mates().some(q => q.jl < JL.T - 14); },
    spawn(...a) { if ((JL.me || JL.mates().length) && JL.alone() && (!this.P || JL.me || this.P.dead || this.P.down) && (!this.jlHot() || this.zs.length > 1)) return false; return g.spawn.apply(this, a); },
    playerTick(dt) { const m = JL.me; if (!m) return g.playerTick.call(this, dt); if (m.t < JL.DRAG + .5) { const { d, p, mx, my, lx, ly, dx, dy, tdx, tdy } = In; In.d = {}; In.p = {}; In.mx = In.my = In.lx = In.ly = 0; try { g.playerTick.call(this, dt); } finally { Object.assign(In, { d, p, mx, my, lx, ly, dx, dy, tdx, tdy }); } return; } return g.playerTick.call(this, dt); },
    gunTick(dt, w, q) { const P = this.P; if (!P.nog) return g.gunTick.call(this, dt, w, q); const d = In.d, p = In.p, s = [d.fire, d.aim, p.fire, p.swap, p.reload, p.nade, p.boom, p.shield]; d.fire = d.aim = p.fire = p.swap = p.reload = p.nade = p.boom = p.shield = 0; if (JL.me) p.melee = 0; P.shU = P.rl = P.burst = P.draw = 0; try { return g.gunTick.call(this, dt, w, q); } finally { [d.fire, d.aim, p.fire, p.swap, p.reload, p.nade, p.boom, p.shield] = s; } },
    near(...a) { const P = this.P, m = JL.me; if (m) return m.t > JL.DRAG + .8 ? { k: 'jail', jl: 1, txt: 'Hold to work the bar loose', sub: Math.round(m.bar * 100) + '%' } : null; let n = g.near.apply(this, a); if (!P || P.down || P.dead) return n; const at = (q, r) => hypot(P.x - q[0], P.z - q[1]) < r && P.y < 1.2;
      if (JL.shut && at(JL.gate, 1.9) && P.x < -48.6 && !(n && n.k === 'revive')) { const L = JL.mates(); if (L.length) return { k: 'jail', jl: 2, txt: 'Hold to open the cell', sub: 'Get ' + L.map(q => JL.name(q)).join(' and ') + ' out' }; }
      if (P.nog) { if (at(JL.table, 2.2)) return { k: 'jail', txt: 'Take your guns back', sub: 'Fully loaded', act: () => JL.arm() }; if (n && !['revive', 'door', 'board', 'egg'].includes(n.k)) n = null; } return n; },
    useTick(dt) { const n = this.over ? null : this.near(); if (n && n.jl) { this.P.use = 0; this.prompt = n; JL.work(n, !!In.d.use, dt); return; } JL.fx = 0; JL.hold = 0; return g.useTick.call(this, dt); },
  });
  // ---- co-op
  const h0 = Net.handle, p0 = Net.push, c0 = Net.recv; Object.assign(Net, {
    handle(q, k, d) { if (k === 'jail') { if (this.playing) { q.jl = JL.T; JL.lock(); G.msg = { a: JL.name(q) + ' was taken', b: 'Open the cell in the dungeon under O Ninho. ' + JL.T + ' seconds', t: 6 }; Snd.play('jlfar'); } return; } if (k === 'jailo') { if (this.playing) { if (d !== 1) void 0; for (const o of this.ps.values()) o.jl = 0; JL.opened(0); if (d === 2) { q.jl = 0; G.msg = { a: 'He came back for ' + JL.name(q), b: 'The gate is open. Get in there', t: 5 }; } } return; } return h0.call(this, q, k, d); },
    push(f) { const r = this.room; if (!r) return p0.call(this, f); this.room = { presence: s => { if (s.p && G.P) s.jl = (JL.me ? Math.ceil(JL.me.left) + 1 : 0) + (G.P.nog ? 100 : 0); return r.presence(s); } }; try { p0.call(this, f); } finally { this.room = r; } },
    recv(id, s, by, now) { c0.call(this, id, s, by, now); const q = this.ps.get(id); if (q && s) { const v = Number.isFinite(s.jl) ? clamp(s.jl | 0, 0, 199) : 0; q.nog = v > 99 ? 1 : 0; q.jl = JL.opT < 1.2 && v % 100 > 0 && !q.jl ? 0 : v % 100; } },
  });
  // the cell counts as a place you can be in, though its gate starts shut
  const m0 = World.mapReach; World.mapReach = function () { const g = CLR.GATE, x = g.x; g.x = 999; try { return m0.call(this); } finally { g.x = x; } };
}
{ // ---- what you see
  const v0 = View.viewGun; View.viewGun = function (dt, P, ...a) { if (P.nog && !(P.ml > 0) && !P.down) return; return v0.call(this, dt, P, ...a); };
  const q0 = View.person; View.person = function (id, x, y, z, yaw, o = {}) { if (o.gun && Net.on && Net.others().some(q => q.nog && hypot((q.rx ?? q.x) - x, (q.rz ?? q.z) - z) < .5)) o = { ...o, gun: null }; return q0.call(this, id, x, y, z, yaw, o); };
  const s0 = View.scene; View.scene = function (dt) { s0.call(this, dt); const P = G.P, e = this.cam && this.cam.eye; if (!P || !P.nog || !e || G.mode === 'menu' || hypot(e[0] - JL.table[0], e[2] - JL.table[1]) > 25) return; this.R.light(JL.table[0], 2.2, JL.table[1] + .5, 4.6, 3.3, 2.2, 1.0); P.guns.slice(0, 3).forEach((w, i) => { const g = this.gunFor(w.id) || this.guns[w.id]; if (g && g.all) this.R.draw(g.all, M.trs(M.id(), JL.table[0] + .1 + (i - 1) * .06, .955 + i * .002, JL.table[1] - .22 + i * .24, Math.PI / 2 + (i - 1) * .12, 0, Math.PI / 2)); }); };
  const h1 = HU.ammo; HU.ammo = function () { if (G.P.nog) return; return h1.apply(this, arguments); };
  const h2 = UI.hud; UI.hud = function (dt) {
    h2.call(this, dt); const P = G.P, g = this.g, u = this.u, W = this.W, H = this.H, m = JL.me; if (!P || this.menu === 'bench' || this.menu === 'pick') return; g.save();
    if (JL.fx > 0 && G.prompt && G.prompt.jl) { const w = 240 * u, y = (HU.promptY ? HU.promptY() : H * .62) + 44 * u; this.rr(W / 2 - w / 2, y, w, 9 * u, 4 * u, 'rgba(6,8,10,.7)'); this.rr(W / 2 - w / 2, y, w * clamp(JL.fx, 0, 1), 9 * u, 4 * u, GOLD); }
    if (m && m.t > JL.DRAG) { const s = Math.max(0, Math.ceil(m.left)), hot = s < 14; this.tx('He comes back in ' + (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'), W / 2, H * .065, 24, hot && Math.sin(this.t * 8) > 0 ? CORAL : INK, 'center', 1); }
    // where they are holding them
    if (!m && !P.dead && View.R && View.R.VP) for (const q of JL.mates()) { const V = View.R.VP, X = -49.2, Y = 1.7, Z = -20, w = V[3] * X + V[7] * Y + V[11] * Z + V[15], a = V[0] * X + V[4] * Y + V[8] * Z + V[12], b = V[1] * X + V[5] * Y + V[9] * Z + V[13]; let sx = a / Math.abs(w || 1), sy = b / Math.abs(w || 1); if (w < 0) sy = -.8; const k = Math.max(1, Math.abs(sx) / .84, Math.abs(sy) / .70); sx /= k; sy /= k; const x = (sx * .5 + .5) * W, y = (.5 - sy * .5) * H, d = Math.round(hypot(P.x - X, P.z - Z)); if (d < 3) continue; const r = 15 * u; this.circ(x, y, r, 'rgba(10,8,8,.72)', CORAL, 2.4 * u); g.strokeStyle = INK; g.lineWidth = 2 * u; g.beginPath(); for (const e of [-6, 0, 6]) { g.moveTo(x + e * u, y - 8 * u); g.lineTo(x + e * u, y + 8 * u); } g.stroke(); this.tx(JL.name(q), x, y + 28 * u, 17, INK, 'center', 1); this.tx(Math.max(0, q.jl - 1) + ' s  \u00b7  ' + d + ' m', x, y + 46 * u, 15, q.jl < 16 ? CORAL : GOLD, 'center', 1); }
    // black, then two slow blinks
    let a = JL.bk > 0 ? Math.min(1, JL.bk / .6) : 0, lid = 0; if (m) { if (m.t < JL.DRAG) a = Math.min(1, m.t / .3); else { const t = m.t - JL.DRAG; lid = t < .7 ? 1 - .45 * smooth(0, .6, t) : t < 1.1 ? .55 + .45 * smooth(.7, 1.0, t) : 1 - smooth(1.1, 2.3, t); a = Math.max(a, .55 * (1 - smooth(0, 2.2, t))); } } if (a > 0) { g.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; g.fillRect(0, 0, W, H); } if (lid > 0) { g.fillStyle = '#000'; const h = H * .56 * lid; for (const s of [0, 1]) { g.beginPath(); const y = s ? H : 0, e = s ? -1 : 1; g.moveTo(0, y); g.lineTo(W, y); g.lineTo(W, y + e * h * 1.0); g.quadraticCurveTo(W / 2, y + e * h * .72, 0, y + e * h); g.closePath(); g.fill(); } } g.restore(); };
}
if (typeof FX !== 'undefined') Object.assign(FX, {
  // the whole way down, five seconds of it: the saw ticking over, his boots, you behind him on the floor, a door, a lock
  jldrag(s, t, at) { const o = at(.95, .55); for (let i = 0; i < 62; i++) { const T = t + .25 + i * .062 + Math.random() * .008, g = .34 * Math.min(1, i / 6) * (i > 50 ? (62 - i) / 12 : 1); s.tone(o, T, .05, 92 + Math.random() * 16, g, 'sawtooth', 60); s.noise(o, T, .035, 1300, g * .5, 'bandpass', 700, 2); } for (let i = 0; i < 6; i++) { const T = t + .5 + i * .68; s.tone(o, T, .20, 74, 1, 'sine', 32); s.noise(o, T, .12, 620, .7, 'lowpass', 120); s.noise(o, T + .16, .40, 900, .30, 'bandpass', 420, 1.4); } s.tone(o, t + 4.5, .7, 58, 1.1, 'sine', 28); s.noise(o, t + 4.5, .22, 1500, .9, 'lowpass', 160); for (const [d, f] of [[0, 940], [.02, 1410], [.05, 620]]) s.tone(o, t + 4.52 + d, .8, f, .16, 'triangle', f * .98); s.noise(o, t + 5.05, .05, 3200, .5, 'bandpass', 1800, 4); s.tone(o, t + 5.05, .12, 1250, .22, 'square', 900); },
  jlfar(s, t, at) { const o = at(.6, .9); s.tone(o, t, 1.6, 52, .9, 'sawtooth', 38, .2); s.tone(o, t + .5, .5, 61, 1, 'sine', 30); s.noise(o, t + .5, .3, 900, .5, 'lowpass', 140); },
  jlgate(s, t, at) { const o = at(.8, .5); s.noise(o, t, .05, 3400, .7, 'bandpass', 1700, 4); s.tone(o, t, .1, 1200, .3, 'square', 800); for (let i = 0; i < 9; i++) s.tone(o, t + .18 + i * .07, .10, 520 + Math.sin(i * 1.9) * 190, .14, 'sawtooth', 430 + Math.sin(i * 2.3) * 160); s.tone(o, t + .95, .5, 70, .9, 'sine', 34); s.noise(o, t + .95, .16, 1800, .6, 'lowpass', 220); },
  jlclank(s, t, at) { const o = at(.55, .4), f = 640 + Math.random() * 260; s.noise(o, t, .03, 3600, .6, 'bandpass', 2100, 3); for (const k of [1, 1.52, 2.31]) s.tone(o, t, .28 / k, f * k, .22 / k, 'triangle', f * k * .99); s.noise(o, t + .06, .16, 700, .3, 'bandpass', 380, 2); },
  jlstep(s, t, at) { const o = at(.9, .7); s.tone(o, t, .22, 70, 1, 'sine', 30); s.noise(o, t, .12, 600, .6, 'lowpass', 120); s.noise(o, t + .22, .3, 800, .2, 'bandpass', 400, 1.5); },
});
if (Snd.MIX) Object.assign(Snd.MIX, { jldrag: [1, .55, 1, .2], jlfar: [.8, .9, 1, .3], jlgate: [1, .5, .3, .5], jlclank: [.8, .4, .3, .5], jlstep: [1, .7, .3, .5] });
