// The Meteor RPG holds five rockets and sends them one after another. The next one slides up by itself after every shot; only the empty tube needs your hand.
// MAG and RES by upgrade: plain, once, twice, three times. A reload takes longer than the old one did for its single rocket
const RK5 = { MAG: [5, 6, 7, 8], RES: [25, 36, 42, 48], RL: 2.4, UP: .52 };
if (typeof GUNS === 'object' && GUNS.meteor) {
  Object.assign(GUNS.meteor, { mag: RK5.MAG[0], res: RK5.RES[0], rl: RK5.RL });
  const m0 = G.magOf, r0 = G.resOf, t0 = G.gunTick, up = w => clamp(w.up === true ? 1 : w.up | 0, 0, 3);
  G.magOf = function (w) { return w && w.id === 'meteor' ? RK5.MAG[up(w)] : m0.call(this, w); }; G.resOf = function (w) { return w && w.id === 'meteor' ? RK5.RES[up(w)] : r0.call(this, w); };
  // the click when the next one is up
  G.gunTick = function (dt, w, g, ...a) { const P = this.P, r = t0.call(this, dt, w, g, ...a); if (w && w.id === 'meteor' && P.guns[P.cur] === w && !P.down) { if (P.fireT < RK5.UP) P.rk5 = 1; else if (P.rk5) { P.rk5 = 0; if (w.mag > 0 && !(P.rl > 0)) Snd.play('mag2'); } } else P.rk5 = 0; return r; };
}
