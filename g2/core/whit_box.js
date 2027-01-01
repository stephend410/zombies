// The Mystery Box with friends. Whoever paid has first pick. Walk away from it, or say no, and anybody can take it while it is up; when everybody has passed it shuts at once.
// Two rules keep it to one gun for one person. Until it is free only the one who paid can take it, and that needs nobody's leave. Once it is free, everybody asks the host, the one who paid too, and the host gives it to whoever asked first.
const BXK = { far: 4.6, away: .9, hold: .45, up: 6.5, wait: 4, end: 12.5 }; // far, away: metres and seconds that count as walking off. hold: how long to hold the "no" button. up: when it goes free it stands at least this many seconds more
const BX = {
  on: 0, id: null, who: '', free: 0, no: {}, near: {}, gone: 0, ask: 0, pend: [], aw: 0, no0: 0, h: 0, paid: 0, luck: 0, end: -9, spun: -9,
  me() { return String(Net.me); }, c() { return G.crates[0]; }, up() { const c = this.c(); return !!c && !c.bye && c.t > 3.6 && !!GUNS[c.id] && this.on; },
  nm(id) { if (id === this.me()) return HU.myName(); const q = Net.others().find(q => String(q.id) === id); return q ? HU.nameOf(q) : 'A teammate'; },
  fresh() { Object.assign(this, { on: 0, id: null, who: '', free: 0, no: {}, near: {}, gone: 0, ask: 0, pend: [], aw: 0, no0: 0, h: 0, paid: 0, luck: 0, end: -9, spun: -9 }); },
  // a new spin, whoever's it is
  spin(who, id) { Object.assign(this, { on: 1, id, who, free: 0, no: {}, near: {}, gone: 0, ask: 0, pend: [], aw: 0, no0: 0, h: 0, spun: G.t }); },
  // ---- everybody hears these ----
  go(why) { if (this.free || !this.on) return; const c = this.c(); this.free = 1; if (c) c.t = Math.min(c.t, BXK.end - BXK.up); if (this.up() || why) { const m = this.who === this.me(); if (G.P && c && hypot(c.s.x - G.P.x, c.s.z - G.P.z) < 26 && Net.count()) UI.toast(m ? 'Anyone can take the ' + GUNS[this.id].name + ' now' : this.nm(this.who) + ' left the ' + GUNS[this.id].name + '. Anyone can take it'); } },
  shut() { const c = this.c(); this.on = 0; this.ask = 0; this.end = G.t; if (c && !c.bye && c.id !== 'bye') { c.t = -1; c.mine = 0; } },
  // ---- the host's part ----
  want(who, id) { if (!GUNS[id] || id !== this.id) return; if (this.gone || !(this.on || G.t - this.end < .9)) { Net.ev('bxto', [this.gone || '-', id]); return; } if (!this.free && who !== this.who) { this.pend.push([who, G.t]); return; } this.grant(who); }, // somebody asks a moment before the word that it is free gets here: they wait their turn
  grant(who) { this.gone = who; const id = this.id; Net.ev('bxto', [who, id]); this.got(who, id); },
  got(who, id) { const mine = who === this.me(); if (mine && this.ask) { this.ask = 0; if (GUNS[id]) G.give(id); } else if (this.ask) { this.ask = 0; Snd.play('no'); UI.toast(who === '-' ? WORD('Too late, the crate has shut') : this.nm(who) + ' got it first'); } else if (!mine && who !== '-' && this.on && G.P && this.c() && hypot(this.c().s.x - G.P.x, this.c().s.z - G.P.z) < 12) UI.toast(this.nm(who) + ' took the ' + GUNS[id].name); if (this.id === id) { if (who !== '-') this.gone = who; this.shut(); } },
  pass(who, v) { if (v) this.no[who] = 1; else delete this.no[who]; },
  host() { if (!this.on || !this.up()) return; const O = Net.others(), here = id => id === this.me() || O.some(q => String(q.id) === id); if (!this.free && !here(this.who)) { this.go(1); Net.ev('bxfree', 0); } if (!this.free) { this.pend = this.pend.filter(q => G.t - q[1] < .7); return; } if (this.pend.length) { const q = this.pend.shift(); this.pend = []; this.grant(q[0]); return; }
    const out = (id, P) => this.no[id] || P.down || P.dead; if (out(this.me(), G.P) && O.every(q => out(String(q.id), q))) { Net.ev('bxshut', this.id); this.shut(); Snd.play('crate', this.c().s.x, this.c().s.z); } },
  // ---- my part ----
  say(v) { if (v === this.no0) return; this.no0 = v; if (G.host) this.pass(this.me(), v); else Net.ev('bxno', v); },
  leave(quick) { const co = Net.count(); if (!co) { if (quick) { this.shut(); Snd.play('crate', this.c().s.x, this.c().s.z); UI.toast(WORD('You left it in the crate')); } return; } if (this.who === this.me() && !this.free) { this.go(1); Net.ev('bxfree', 0); } this.say(1); if (quick && this.who !== this.me()) UI.toast('You passed on it'); },
  take() { const c = this.c(); if (!this.up() || this.ask) return; const own = this.who === this.me(); if (own && !this.free) { const id = this.id; this.gone = this.me(); Net.ev('bxto', [this.me(), id]); this.shut(); c.open = 1; G.give(id); return; } if (!this.free) return; this.ask = G.t + BXK.wait; this.say(0); if (G.host) this.want(this.me(), this.id); else Net.ev('bxask', this.id); },
  tick(dt) { const c = this.c(), P = G.P; if (!c || !P) return; if (this.on && (c.t < 0 || c.bye || c.id === 'bye')) { this.on = 0; this.end = G.t; } if (this.ask && G.t > this.ask) { this.ask = 0; if (!this.gone) UI.toast(WORD('The crate has shut')); } if (!this.up()) { this.h = 0; return; }
    const d = hypot(c.s.x - P.x, c.s.z - P.z), out = P.down || P.dead, me = this.me(); if (d < 3.2 && !out) { this.near[me] = 1; if (this.aw >= BXK.away && !this.nq) this.say(0); this.aw = 0; } else if (d > BXK.far || out) { this.aw += dt; if (this.aw > BXK.away && Net.count() && (this.near[me] || this.who === me)) this.leave(0); } if (d > BXK.far) this.nq = 0;
    const n = G.prompt, k = n && n.k === 'crate' && n.take && !this.no0 && !P.sprint, D = In.d.slide && k; if (D) { this.h += dt; if (this.h >= BXK.hold) { this.h = 0; this.nq = 1; this.leave(1); if (P.crouch) P.crouch = false; } } else this.h = 0; if (G.host) this.host(); },
  // what stands in front of you says
  sub(n) { const k = UI.key('slide'), no = 'Hold ' + (k || 'the slide button') + ' to say no', s = n.sub || G.swapSub(this.id); return (s ? s + '. ' : '') + no; },
  near_(n) { const c = this.c(); if (!n || n.k !== 'crate' || !this.up()) return n; const own = this.who === this.me(), g = GUNS[c.id].name; if (this.ask) return { ...n, txt: 'Taking ' + g, sub: '', take: 0, done: 1 }; if (own || this.free) return { ...n, c, txt: 'Hold to take ' + g, sub: this.no0 ? own ? 'You said no. Still yours if you are quick' : 'You passed. Still there if you want it' : this.sub(own ? n : { sub: '' }), take: 1, done: 0, cost: 0 }; return { ...n, txt: g, sub: this.nm(this.who) + ' gets first pick', done: 1, take: 0 }; },
};
{ const s0 = G.start, t0 = G.tick, n0 = G.near, a0 = G.act, b0 = G.spinBox, e0 = G.boxSeen, sp = G.spend, hd = Net.handle, pu = Net.push, rc = Net.recv; let spent = 0;
  Object.assign(G, {
    start() { BX.fresh(); s0.call(this); }, tick(dt) { t0.call(this, dt); BX.tick(dt); },
    spend(n) { const p = this.P.pts, r = sp.call(this, n); spent = Math.max(0, p - this.P.pts); return r; },
    near() { return BX.near_(n0.call(this)); },
    act(n) { if (n.k === 'crate' && (n.take || n.done)) { if (n.take) BX.take(); return; } a0.call(this, n); },
    spinBox(c) { const l = this.P.luck, p = spent; b0.call(this, c); BX.spin(BX.me(), c.id); BX.paid = p; BX.luck = l; },
  });
  Object.assign(Net, {
    push(f) { const r = this.room; if (!r) return pu.call(this, f); this.room = { presence: s => { const c = G.crates && G.crates[0]; s.bx = this.on && this.isHost && this.playing && c && !c.bye && c.t >= 0 && BX.on && GUNS[c.id] ? [c.id, BX.who, Math.round(c.t * 10), BX.free] : 0; if (s.bx && JSON.stringify(s).length > 4040) s.bx = 0; return r.presence(s); } }; try { return pu.call(this, f); } finally { this.room = r; } },
    // somebody who comes in while a gun is up sees it too
    recv(id, s, ...a) { rc.call(this, id, s, ...a); if (!s || !this.on || this.isHost || !this.playing || id !== this.hostId || !Array.isArray(s.bx) || !G.P) return; const [k, who, t, fr] = s.bx, c = G.crates[0]; if (!c || c.bye || c.t >= 0 || BX.on || !GUNS[k] || G.t - BX.end < 2 || !(t > 12)) return; BX.spin(String(who), k); BX.free = fr ? 1 : 0; Object.assign(c, { t: clamp(+t / 10 || 0, 0, 12), id: k, mine: 0, by: BX.nm(String(who)) }); },
    handle(q, k, d) { if (!this.playing || !G.P) return hd.call(this, q, k, d); const id = String(q.id), c = G.crates[0], H = this.isHost;
      // two people pay in the same moment: the host's spin counts, or else the one of whoever comes first by name. The other gets their points back and sees the gun that is really there
      if (k === 'spin') { if (!c || c.bye || d !== 'bye' && !GUNS[d]) return; const two = c.t >= 0 && c.t < 2 && c.id && BX.spun > -9 && BX.who !== id && G.t - BX.spun < 2, old = BX.who, hs = String(H ? this.me : this.hostId), rank = a => (a === hs ? '0' : '1') + a; if (two) { if (rank(old) < rank(id)) return; c.n--; if (old === String(this.me)) { if (c.id !== 'bye') { if (BX.paid) G.pay0(BX.paid); G.P.luck = BX.luck || G.P.luck; } UI.toast(BX.nm(id) + ' was first. You got your points back'); } } hd.call(this, q, k, d); if (c.t >= 0) { c.by = BX.nm(id); BX.spin(id, d); } return; }
      if (k === 'took') return; // the older word for it
      if (k === 'bxfree') { if (id === BX.who) BX.go(1); else if (id === String(this.hostId)) BX.go(1); return; }
      if (k === 'bxask') { if (H) BX.want(id, d); return; }
      if (k === 'bxno') { if (H) BX.pass(id, d ? 1 : 0); return; }
      if (k === 'bxshut') { if (id === String(this.hostId) && BX.id === d) { BX.shut(); Snd.play('crate', c.s.x, c.s.z); } return; }
      if (k === 'bxto') { if (!Array.isArray(d) || !GUNS[d[1]]) return; if (id === String(this.hostId) || d[0] === id && id === BX.who) BX.got(String(d[0]), d[1]); return; }
      return hd.call(this, q, k, d); },
  });
}
