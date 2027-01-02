// The Meteor RPG holds five rockets and sends them one after another. The next one slides up by itself after every shot; only the empty tube needs your hand.
// MAG and RES by upgrade: plain, once, twice, three times. A reload takes longer than the old one did for its single rocket
const RK5 = { MAG: [5, 6, 6, 6], RES: [25, 36, 48, 60], RL: [2.4, 2.4, 2.2, 1.9], UP: .52, GAP: .075 }; // once upgraded: hold the trigger and all six are gone in half a second. GAP: seconds from one to the next
if (typeof GUNS === 'object' && GUNS.meteor) {
  Object.assign(GUNS.meteor, { mag: RK5.MAG[0], res: RK5.RES[0], rl: RK5.RL[0] }); RK5.g = [1, 2, 3].map(u => Object.assign({}, GUNS.meteor, { auto: 1, rpm: 60 / RK5.GAP, rl: RK5.RL[u] }));
  const m0 = G.magOf, r0 = G.resOf, t0 = G.gunTick, up = w => clamp(w.up === true ? 1 : w.up | 0, 0, 3);
  G.magOf = function (w) { return w && w.id === 'meteor' ? RK5.MAG[up(w)] : m0.call(this, w); }; G.resOf = function (w) { return w && w.id === 'meteor' ? RK5.RES[up(w)] : r0.call(this, w); };
  // the click when the next one is up
  G.gunTick = function (dt, w, g, ...a) { const P = this.P, v = w && w.id === 'meteor' ? up(w) : 0, r = t0.call(this, dt, w, v ? RK5.g[v - 1] : g, ...a); if (w && w.id === 'meteor' && P.guns[P.cur] === w && !P.down) { if (P.fireT < (v ? .12 : RK5.UP)) P.rk5 = v ? 0 : 1; else if (P.rk5) { P.rk5 = 0; if (w.mag > 0 && !(P.rl > 0)) Snd.play('mag2'); } } else P.rk5 = 0; return r; };
}
