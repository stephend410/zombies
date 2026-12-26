// When the last jaguar is down everybody's guns fill up by themselves, wherever they stand: big words across the screen and a sound of their own. Once a round for each player. Somebody who is down or out gets it when they are back up.
{ const K = 2.9, o0 = JAG.fresh, e0 = JAG.end, u0 = JAG.out, i0 = JAG.in, t0 = JAG.tick, h0 = Net.handle, b0 = UI.hud, n0 = JAG.bank;
  Object.assign(JAG, {
    mx: 0, owe: 0, mt: -99, // mx: the round paid last, owe: one waits for you, mt: when the words came up
    fresh() { o0.call(this); this.mx = this.owe = 0; this.mt = -99; },
    last() { if (this.got) return; this.got = 1; const r = this.cur || G.round; Net.ev('jagmax', r); this.max(r); },
    // whichever way the round ran out, nobody goes without
    end() { if (this.s && G.host && !G.over) this.last(); e0.call(this); },
    max(r) { if (!r || r === this.mx) return; this.mx = r; this.owe = 1; this.pay(); },
    pay() { const P = G.P; if (!this.owe || !P || P.dead || P.down || G.over) return; this.owe = 0; const m = G.msg; G.takeDrop('ammo', false); G.msg = m && m.t > .6 && !/ammo/i.test(m.a) ? m : null; this.mt = G.t; Snd.play('jagmax'); G.shake = Math.max(G.shake, .12); },
    tick(dt) { t0.call(this, dt); this.pay(); },
    out() { return u0.call(this) + ',' + (this.mx | 0).toString(36); },
    in(t) { const v = t.split(','); i0.call(this, v.slice(0, 4).join(',')); const r = parseInt(v[4] || '0', 36); if (r && r === G.round) this.max(r); },
  });
  Net.handle = function (q, k, d) { if (k === 'jagmax') { if (this.playing && !this.isHost && Number.isFinite(+d)) JAG.max(d | 0); return; } return h0.call(this, q, k, d); };
  UI.hud = function (...a) { const r = b0.apply(this, a), t = G.t - JAG.mt; if (t < 0 || t > K || G.mode !== 'play') return r; const g = this.g, u = this.u, W = this.W, H = this.H, i = smooth(0, .16, t), o = 1 - smooth(K - .55, K, t), s = 1 + .5 * (1 - i) + .02 * Math.sin(t * 9), y = H * .27;
    g.save(); if (t < .5) { g.globalAlpha = .20 * (1 - t / .5); g.fillStyle = '#ffb43a'; g.fillRect(0, 0, W, H); } g.globalAlpha = i * o; const l = g.createLinearGradient(W * .18, 0, W * .82, 0); l.addColorStop(0, 'rgba(8,5,3,0)'); l.addColorStop(.5, 'rgba(8,5,3,.72)'); l.addColorStop(1, 'rgba(8,5,3,0)'); g.fillStyle = l; g.fillRect(W * .18, y - 58 * u, W * .64, 118 * u);
    this.tx('MAX AMMO', W / 2, y - 8 * u, 74 * s, '#ffc64a', 'center', 1); this.tx('The jaguars are dead. Every gun is full', W / 2, y + 47 * u, 24, '#fff3da', 'center', 0); g.restore(); return r; };
}
// the sound: rounds racked home, then a low bell and three bright horns stepping up
FX.jagmax = (s, t, at) => { const o = at(1, .5); for (const d of [0, .07, .14, .21]) { s.noise(o, t + d, .03, 3400, .55, 'bandpass', 1700, 4); s.tone(o, t + d, .04, 210, .22, 'square', 120); } for (const [m, a, l] of [[1, .42, 2.2], [2.01, .2, 1.6], [2.76, .12, 1.1]]) s.tone(o, t + .30, l, 98 * m, a, 'sine', 97 * m, .002); [[.30, 293.7], [.44, 370], [.58, 440], [.58, 587.3]].forEach(([d, f], i) => { for (const e of [.996, 1.005]) s.tone(o, t + d, i < 2 ? .22 : 1.15, f * e, .13, 'sawtooth', f * e, .02); }); };
