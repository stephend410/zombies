// CORE, the same on every map: the weapon upgrade machine keeps your gun until you pick it up.
// You put a gun in, it leaves your hands (your only gun? a plain pistol fills in), the machine works, and it lies there for 15 seconds for you to take. Save and exit keeps it too.
// A map only says where its machine is, what it looks and sounds like and how its words read: PAP.at, PAP.floor, PAP.near, PAP.W, PAP.work, PAP.ready, PAP.gone. Never copy this file into a map.
const PAP = {
  RDY: 2.5, KEEP: 15, WARN: 5, bed: [], from: null,
  at() { return FG.at(); }, floor() { return FG.y(); }, near(P) { return FG.near(P); }, // where a gun lies, the floor it stands on, whether you are close enough to put one in
  W: { busy: 'Working on it', left: n => 'It melts in ' + n, gone: 'It keeps a gun for 15 seconds, then it melts', done: 'is done. Take it out', last: 'melts in', col: '#f0b73c' },
  work() { }, ready() { }, gone() { }, // (q, before), (q), (q): what a map shows and plays while it works, when a gun is done, and when nobody took it
  mine() { return this.bed.find(q => q.me) || null; }, shown() { return this.mine() || this.bed[this.bed.length - 1] || null; }, left(q) { return this.RDY + this.KEEP - q.t; },
  put(me, id, up, by, w, old) { this.bed = this.bed.filter(q => me ? !q.me : q.me || q.by !== by); this.bed.push({ me, id, up, by, w, old, t: 0 }); if (this.bed.length > 6) this.bed.splice(this.bed.findIndex(q => !q.me), 1); },
  tick(dt) {
    const P = G.P; if (!P || !this.bed.length) return;
    for (const q of this.bed) { const t0 = q.t; if (!(q.me && P.down && q.t > this.RDY)) q.t += dt; /* it waits while you are down */ this.work(q, t0); if (q.me && !q.out && !P.kiln) q.done = 1; /* something cut it short before the gun left your list: it is still yours */ if (q.me && P.dead) q.done = 1;
      if (q.me && q.out && !q.done) { if (!q.rang && q.t >= this.RDY) { q.rang = 1; this.ready(q); } const l = this.left(q), s = Math.ceil(l); if (l <= this.WARN && l > 0 && s !== q.s) { q.s = s; Snd.play('tick'); Feel.rum(.22, .45, 90); } }
      if (this.left(q) <= 0 && !q.done) { q.done = 1; if (q.me) { for (const w of P.guns) delete w.tmp; Net.ev('fgtk', 0); G.msg = { a: G.nameOf(q.w) + ' is gone', b: this.W.gone, t: 4 }; Snd.play('no'); } this.gone(q); } }
    if (this.bed.some(q => q.done)) this.bed = this.bed.filter(q => !q.done);
  },
  // the gun leaves your hands: it is not in your list any more until you take it
  hand(P, k) { const q = this.mine(), i = P.guns.indexOf(k.w); P.kiln = null; if (!q || i < 0) return; q.out = 1; q.i = i; P.guns.splice(i, 1); if (!P.guns.length) { const w = G.gun('rivet'); w.tmp = 1; P.guns.push(w); } P.cur = Math.min(i, P.guns.length - 1); P.next = undefined; P.sw = .35; P.rl = P.burst = P.draw = 0; Snd.play('swap'); },
  take() {
    const q = this.mine(), P = G.P; if (!q || !q.out || q.t < this.RDY || P.kiln) return; const w = q.w; this.bed = this.bed.filter(o => o !== q); Net.ev('fgtk', 0);
    let i = P.guns.findIndex(g => g.tmp); if (i < 0) i = P.guns.findIndex(g => g.id === w.id); if (i < 0 && P.guns.length >= G.slots()) i = P.cur; if (i < 0) { i = Math.min(q.i | 0, P.guns.length); P.guns.splice(i, 0, w); } /* back to the place it had */ else P.guns[i] = w; for (const g of P.guns) delete g.tmp;
    if (P.tc) P.tc.up = 0; P.cur = i; P.next = undefined; P.sw = .35; P.rl = P.burst = P.draw = 0; P.shU = 0; w.mag = G.magOf(w); w.res = G.resOf(w); Snd.play('swap'); Snd.play('lvup');
    const a = LV.am(w), mx = G.maxUp(w); G.msg = { a: G.nameOf(w), b: 'Level ' + LVR[w.up] + '. ' + (a ? 'Special ammo: ' + LVA[a].name + '. ' + LVA[a].d : w.up < mx ? 'Next level: ' + G.lvCost(w).toLocaleString('en-US') : 'Far more damage'), t: 4.4 }; Feel.rum(.5, .7, 180);
  },
  // what the button in front of the machine does
  ask(n) {
    const P = G.P, q = this.mine(); if (!q || !P) return n; const a = this.at(), W = this.W;
    if (q.out && !P.down && Math.abs(P.y - this.floor()) < 1.6 && hypot(P.x - a[0], P.z - a[2]) < 2.9 && !(n && n.k === 'revive') && (q.t < this.RDY ? Math.abs(angd(P.yaw, Math.atan2(P.x - a[0], P.z - a[2]))) < 1.25 : 1)) { if (q.t < this.RDY) return { k: 'kbusy', txt: W.busy, sub: G.nameOf(q.w), done: 1 }; const sw = !P.guns.some(g => g.tmp || g.id === q.w.id) && P.guns.length >= G.slots(); if (!G.aims(a[0], a[2], .6)) return n && n.k !== 'kiln' ? n : { k: 'kbusy', txt: G.nameOf(q.w) + ' is done', sub: 'Look at it to take it', done: 1 }; return { k: 'fgun', swap: 1, txt: 'Take ' + G.nameOf(q.w), sub: (sw ? 'Swaps with ' + G.nameOf(P.guns[P.cur]) + '. ' : '') + W.left(Math.max(1, Math.ceil(this.left(q)))), act: () => this.take() }; }
    return n && n.k === 'kiln' ? { ...n, k: 'kbusy', txt: 'Weapon Upgrade', sub: 'Your ' + G.nameOf(q.w) + ' is in there', done: 1, cost: 0, act: undefined } : n;
  },
  // the ring over your own gun, running out; and one line wherever you are for the last seconds
  ring(ui) {
    const q = this.mine(), P = G.P; if (!q || !q.out || q.t < this.RDY || G.over || ui.menu || !P || HU.intro) return; const l = this.left(q), k = clamp(l / this.KEEP, 0, 1), low = l <= this.WARN, W = this.W, g = ui.g, u = Math.max(ui.u, .66), c = View.cam, a = this.at(), w = ui.W, h = ui.H, f = 1 / Math.tan(c.fov / 2), sy = Math.sin(c.yaw), cq = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch), dx = a[0] - c.eye[0], dy = a[1] + .42 - c.eye[1], dz = a[2] - c.eye[2], rx = dx * cq - dz * sy, d0 = -(dx * sy + dz * cq), ry = dy * cp - d0 * sp, fz = d0 * cp + dy * sp, D = hypot(dx, dz); let seen = 0;
    if (fz > .5 && D < 34 && Math.abs(P.y - this.floor()) < 3) { const X = w / 2 + rx / fz * f * h / 2, Y = Math.max(ui.sa.t + 60 * u, h / 2 - ry / fz * f * h / 2); if (X > 40 * u && X < w - 40 * u && Y < h - 60 * u) { seen = 1; const r = clamp(150 / fz, 21, 34) * u, pu = low ? 1 + .10 * Math.abs(Math.sin(q.t * 6.5)) : 1; ui.circ(X, Y, r * pu, 'rgba(8,10,12,.72)', 'rgba(243,233,210,.20)', 5 * u); ui.arc(X, Y, r * pu, k, low ? '#ff5a3c' : W.col, 5 * u); ui.tx(String(Math.max(1, Math.ceil(l))), X, Y + u, r / ui.u * .98, low ? '#ff8d6a' : INK, 'center', 1, 0, 0); } }
    if (low && (!seen || D > 5) || !seen && D > 6 && q.t < this.RDY + 3) { const y = HU.slot('forge', 3, 34 * u, h * .30), s = G.nameOf(q.w) + ' ' + (low ? W.last + ' ' + Math.max(1, Math.ceil(l)) : W.done); g.globalAlpha = 1; ui.tx(s, w / 2, y + 17 * u, 24 * u / ui.u, low ? '#ff8d6a' : W.col, 'center', 1, w * .8); }
  },
};
{ const s0 = G.start, t0 = G.tick, g0 = G.glaze, k0 = G.gunTick, n0 = G.near, d0 = G.fgDone, h0 = Net.handle, f0 = FG.start, u0 = UI.hud; Object.assign(G, {
  start() { s0.call(this); PAP.bed = []; }, tick(dt) { t0.call(this, dt); PAP.tick(dt); }, near() { return PAP.ask(n0.call(this)); },
  glaze() { g0.call(this); const k = this.P.kiln; if (!k || !k.w || !k.m && !PAP.near(this.P)) return; /* the free upgrade gum works anywhere, straight in your hands */ k.t = k.T = .80; k.bed = 1; PAP.put(1, k.id, k.up, 0, k.w, k.old); if (!k.m) Net.ev('papin', [k.id, k.up]); Feel.rum(.45, .35, 150); },
  gunTick(dt, w, g) { const P = this.P, k = P.kiln; if (k && k.bed && k.t <= dt) { PAP.hand(P, k); w = P.guns[P.cur]; g = this.gs(w); } return k0.call(this, dt, w, g); },
  fgDone() { PAP.bed = PAP.bed.filter(q => !(q.me && !q.out)); return d0.call(this); }, // cut short by a fall: the gun is still in your hands, already the better one
});
  FG.start = function (id, up, me, by) { f0.call(this, id, up, me, by); if (!me) PAP.put(0, id, up, PAP.from); };
  Net.handle = function (q, k, d) { if (k === 'fgtk') { PAP.bed = PAP.bed.filter(o => o.me || o.by !== q.id); return; } PAP.from = q.id; if (k === 'papin') { if (this.playing && Array.isArray(d) && GUNS[d[0]]) PAP.put(0, d[0], clamp(d[1] | 0, 1, 3), q.id); return; } return h0.call(this, q, k, d); };
  UI.hud = function (dt) { u0.call(this, dt); PAP.ring(this); };
}
