// What a gun does when you pull the trigger, the parts that came out of real games: a trigger for each hand, rounds that blow up where they land, and a sawed-off that never stops at its best level.
// ---- a pair of guns: the left trigger fires the left one, the right trigger the right one. Nobody aims down the sights of two guns. With a finger on glass it stays as it was, one button for both
const TW = {
  L: 0, was: 0, buf: 0, cd: 0, hand: -1, told: 0, SPEED: .70, // SPEED: how fast each hand is against the two together before, so both triggers at once are 1.4 times as fast
  of(g) { const m = this.m ||= new WeakMap(); let q = m.get(g); if (!q) m.set(g, q = { ...g, rpm: g.rpm * this.SPEED }); return q; },
  on: (P = G.P) => !!P && !P.dead && isDual((P.guns[P.cur] || {}).id) && In.mode !== 'touch' && !P.shU && !(P.tc && P.tc.up) && !P.nog,
  left(dt, w, g) { const P = G.P, S = this, free = G.has('bottom'), ch = P.soups.double ? 1.33 : 1; S.cd = Math.max(S.cd - dt, -.1); if (S.press) S.buf = G.t + .16;
    if (P.sw > 0 || P.ml > 0 || P.nadeT > .15 || P.kiln || G.over || G.mode !== 'play') return; if (!(g.auto ? S.held : S.press || S.buf > G.t) || S.cd > 0) return; if (P.sprint) { P.sprint = false; S.cd = Math.max(S.cd, .12); return; }
    if (w.mag <= 0 && !free) { if (w.res > 0) G.reload(w, G.gs(w)); else if (S.press) Snd.play('empty'); return; } if (P.rl > 0) P.rl = 0; const c = P.cd; S.hand = 1; try { G.fire(w, g, free); } finally { S.hand = -1; } P.cd = c; S.buf = 0; S.cd = 60 / g.rpm / ch; },
};
// ---- the sawed-off: at its best level the next two shells are in before the hammers are back, straight from your pocket. And the big ones feel it
const SGB = { up: 3, big: 1.6 };
{ const pt = G.playerTick, gt = G.gunTick, f0 = G.fire, hz = G.hurtZ, st = G.start; Object.assign(G, {
  start(...a) { TW.L = TW.was = TW.buf = TW.cd = TW.told = 0; TW.hand = -1; return st.apply(this, a); },
  playerTick(dt, ...r) { const d = In.d, a = d.aim, on = TW.on(), h = on && a ? 1 : 0; TW.press = on && (Cfg.aimTog && In.mode === 'pad' ? h !== TW.was : h && !TW.was) ? 1 : 0; TW.held = h; TW.was = h; if (!on) { TW.buf = 0; return pt.call(this, dt, ...r); } d.aim = 0; try { return pt.call(this, dt, ...r); } finally { d.aim = a; } },
  gunTick(dt, w, g, ...r) { const P = this.P; if (!TW.on() || !w || !isDual(w.id)) { const v = gt.call(this, dt, w, g, ...r); if (w && w.id === 'backhand' && w.up >= SGB.up && !(P.rl > 0) && w.res > 0 && w.mag < 2 && P.guns[P.cur] === w) { const n = Math.min(2 - w.mag, w.res); w.mag += n; w.res -= n; } return v; }
    const q = TW.of(g); if (!TW.told && P.gnd && !P.kiln && !(P.sw > 0) && !(this.msg && this.msg.t > 0)) { TW.told = 1; const L = UI.key('aim'), R = UI.key('fire'); this.msg = { a: 'One trigger for each gun', b: (L ? L : 'Aim') + ' fires the left one, ' + (R ? R : 'Fire') + ' the right one', t: 4 }; }
    TW.hand = 0; let v; try { v = gt.call(this, dt, w, q, ...r); } finally { TW.hand = -1; } if (P.guns[P.cur] === w) TW.left(dt, w, q); return v; },
  fire(w, g, free, ...r) { const P = this.P; if (TW.hand >= 0 && isDual(w.id)) P.dw = 1 - TW.hand; return f0.call(this, w, g, free, ...r); },
  hurtZ(z, dmg, o) { if (z && LV.big(z) && o && o.k === 'gun' && GS.cur && GS.cur.id === 'backhand') dmg *= SGB.big; return hz.call(this, z, dmg, o); },
}); }
// ---- the starting pistol out of the Forge comes back as two, and every round they fire blows up on whatever it hits: a white flash, fire, black smoke, stones and dust off the ground or the wall. The dead near it are thrown. You and your friends are not hurt by it
const PXB = { r: 2.5, k: 1.7, n: 0, at: -9 }; Object.assign(GUNS.hustle, { xp: PXB.r }); XPL.self = 0; XPL.gap = 1e9;
Object.assign(GS.XP, { b: 640, bt: .150, t: [118, 30], tt: .210, tg: 1.7, c: [1150, .0160, .85], d: 3.6 }); // deeper and longer than a shot: a charge going off
Object.assign(G, {
  xplFx(x, y, z, mine) {
    Snd.play('xpop', x, z); const P = this.P, d = hypot(P.x - x, P.z - z), low = Cfg.quality === 'Smooth', q = this.parts, busy = this.t - PXB.at < .07 || q.length > 900 ? .5 : 1, N = n => Math.ceil(n * busy * (low ? .55 : 1)), g = World.H(x, z, y + .3), gr = y - g < 1.0; PXB.at = this.t; if (d > 60) return;
    if (d < 12) this.shake = Math.max(this.shake, .30 * (1 - d / 12)); this.lights.push({ x, y: y + .3, z, r: 9.5, c: [4.6, 2.5, .85], t: 0, l: .10 }, { x, y: y + .4, z, r: 6.5, c: [2.2, .85, .22], t: 0, l: .30 });
    // the flash, a ring of pressure, the fire
    q.push({ k: 0, x, y, z, s: .75, gs: 5, c: [1, .93, .78], a: 1, t: 0, l: .055, vx: 0, vy: 0, vz: 0 }, { k: 3, x, y, z, s: .85, gs: 6, c: [1, .70, .32], a: 1, t: 0, l: .10, vx: 0, vy: 0, vz: 0, r: rnd(TAU) }); if (gr) q.push({ k: 4, x, y: g + .05, z, s: .35, gs: 11, c: [.75, .60, .44], a: .34, t: 0, l: .20, vx: 0, vy: 0, vz: 0 });
    for (let i = N(8); i--;) { const a = rnd(TAU), v = rnd(.8, 4.6); q.push({ k: 0, x: x + Math.cos(a) * .08, y, z: z + Math.sin(a) * .08, s: rnd(.26, .52), gs: .9, c: i % 3 ? [1, .36, .07] : [1, .62, .24], a: .9, t: 0, l: rnd(.14, .34), vx: Math.cos(a) * v, vy: rnd(.6, 4.2), vz: Math.sin(a) * v, dr: 5 }); }
    // smoke that hangs for a moment, dust along the ground
    for (let i = N(5); i--;) { const a = rnd(TAU), v = rnd(.3, 1.9), k = rnd(.6, 1.5); q.push({ k: 2, x, y: y + rnd(0, .25), z, s: rnd(.24, .44), gs: .75, c: [.25 * k, .235 * k, .22 * k], a: .62, t: 0, l: rnd(.6, 1.25), vx: Math.cos(a) * v, vy: rnd(.5, 1.9), vz: Math.sin(a) * v, g: -.3, dr: 2 }); }
    // what it tears out: stones and dirt off the ground, chips off a wall, sparks from both
    for (let i = N(8); i--;) { const a = rnd(TAU), v = rnd(1, 5.4); q.push({ k: 6, x, y: y + .05, z, s: rnd(.014, .040) * (i % 4 ? 1 : 1.7), c: i % 3 ? [.105, .080, .058] : [.22, .20, .175], a: 1, t: 0, l: rnd(.5, 1.0), vx: Math.cos(a) * v, vy: rnd(1.6, 6.4), vz: Math.sin(a) * v, g: 13, r: rnd(TAU) }); }
    for (let i = N(8); i--;) { const a = rnd(TAU), v = rnd(3, 10); q.push({ k: 1, x, y, z, s: .013, c: [1, .68, .30], a: 1, t: 0, l: rnd(.14, .38), vx: Math.cos(a) * v, vy: rnd(0, 7.5), vz: Math.sin(a) * v, g: 12, st: .035 }); }
    if (y - g < .8 && this.kscar && this.kscar.length < 7 && ++PXB.n % 2) this.kscar.push({ x, y: g + .012 + rnd(.006), z, s: .62, a: rnd(TAU), t: this.t });
    // whoever died of it in this same blink is thrown, not dropped
    for (const o of this.dead) { const e = hypot(o.x - x, o.z - z); if (this.t - o.t0 < .1 && e < PXB.r && !o.pxb) { o.pxb = 1; o.mode = 3; o.kx = (o.x - x) / (e || 1); o.kz = (o.z - z) / (e || 1); this.goo(o.x, o.y + 1, o.z, 10, 1.5); } } void mine;
  },
});
