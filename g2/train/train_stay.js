// Where the train stops, how long, and how often. The train waits three rounds at the most and then goes by itself, with plenty of warning. Whoever gets it moving sooner is paid for it.
// k: 0 the town, 1 the ranch, 2 the mine. ok: built and ready to be visited
const STOPS = [{ name: 'Hard Luck', what: 'Town ahead', say: 'Hard Luck. Buy what you can', sub: 'The train stops in Hard Luck, the town with the gunsmith', ok: 1 }];
const STAY = { rounds: 3, warn: 30, max: 720, gap: [4, 6], alone: [9, 13], first: [5, 7], // rounds it waits, seconds of warning when it goes by itself, the longest it stands whatever happens, rounds on the move between two stops (and when the town is the only one)
  bonus: r => Math.min(1000, 250 + 50 * r) }; // for each full round you leave early, for everybody
Object.assign(Trip, { what: 0, due: 0, sched: 0, seq: [],
  stopName() { return STOPS[this.what].name; },
  // rounds still to go here, this one counted
  stay() { return Train.st === 2 && this.due ? Math.max(0, this.due - G.round + (G.wait > 0 && G.left <= 0 ? 0 : 1)) : 0; },
  // what comes next: never the same twice running, and the town no later than every third time
  plan() { const L = STOPS.map((_, i) => i).filter(i => STOPS[i].ok), S = this.seq; if (L.length < 2 || !S.length) { S.push(0); return 0; } let k; if (!S.slice(-2).includes(0)) k = 0; else { const O = L.filter(i => i !== S[S.length - 1]), old = O.filter(i => i && !S.slice(-3).includes(i)); k = pick(old.length && Math.random() < .75 ? old : O); } S.push(k); if (S.length > 6) S.shift(); return k; },
  // the next stop, counted from when we leave
  after(early) { const n = STOPS.filter(s => s.ok).length; this.next = Math.max(1, G.round) + 1 + this.int(...(n > 1 ? STAY.gap : STAY.alone)) - (early ? 1 : 0); },
  round(r) { if (Train.st === 2) { if (r >= this.due && !Train.lv) Train.goNow(); return; } if (this.tu) return; if (r + 1 >= this.next) { this.what = this.plan(); this.sched = 1; this.next = r + 99; this.call(TRIP.far); return; } if (--this.left <= 0) this.onward(Train.s + TRIP.ahead); },
});
TRIP.first = STAY.first;
{ const rs = Trip.reset, tk = Trip.tick, tn = Train.town, lv = Train.leave, rd = G.onRound, sp = Train.stop;
  Trip.reset = function () { Object.assign(this, { what: 0, due: 0, sched: 0, seq: [], t10: 0, out: 0 }); rs.call(this); };
  Train.stop = function (k) { if (!this.st && !Trip.tu && Number.isInteger(k)) Trip.what = k; return sp.call(this); };
  Train.town = function (dt) { const a = this.st, g = tn.call(this, dt); if (a === 1 && this.st === 2) { Trip.due = Math.max(1, G.round + (G.wait > 0 && G.left <= 0 ? 1 : 0)) + STAY.rounds - 1; Trip.tell = 1.5; Trip.t10 = 99; } if (a === 2 && this.st === 3 && G.host) Trip.after(Trip.early); return g; };
  // it goes by itself: bells first, then the whistle
  Train.goNow = function (from) { if (this.st !== 2 || this.lv) return; this.lv = STAY.warn; Trip.early = 0; Trip.t10 = 99; WST.whistle(1, 'whi_go'); for (let i = 0; i < 4; i++) WST.play('bell_hand', 0, NOSE + 8, .8, { d: 3.4 + i * .7, carry: .05, r: .7 }); G.msg = { a: 'All aboard', b: 'The train leaves in ' + STAY.warn + ' seconds', t: 5 }; if (!from) Net.ev('tauto', 1); };
  // pulled by hand: sooner is better
  Train.leave = function (from) { if (this.st !== 2 || this.lv) return; const n = Trip.sched ? Math.max(0, Trip.stay() - 1) : 0; Trip.early = n > 0 ? 1 : 0; lv.call(this, from); Trip.t10 = 99; if (!from && n > 0) { const b = Math.round(STAY.bonus(Math.max(1, G.round)) * n / 50) * 50; Trip.paid(b); Net.ev('tbonus', b); } };
  Trip.paid = b => { G.pay(b); G.msg = { a: 'Ahead of time', b: 'Everybody gets ' + b.toLocaleString('en-US') + '. We leave in ' + BRAKE.warn + ' seconds', t: 5 }; WST.play('coin', null, null, .8); };
  Trip.tick = function (dt) { tk.call(this, dt); if (Train.st !== 2) { this.out = 0; return; } const P = G.P, l = Train.lv;
    if (this.tell > 0 && (this.tell -= dt) <= 0) G.msg = { a: this.stopName(), b: this.sched ? 'The train waits three rounds. Leave sooner and you all get paid' : 'The train waits three rounds', t: 5.5 };
    if (!l) { if (G.host && Train.tt > STAY.max && G.round) Train.goNow(); return; }
    const s = Math.ceil(l); if (s < this.t10) { this.t10 = s; if (s <= 10 || s % 5 === 0) WST.play('bell_hand', 0, NOSE + 8, s <= 5 ? .9 : .6, { carry: .05, r: s <= 5 ? .8 : .7 }); if (s === 5) WST.whistle(1, 'whi_short'); }
    const off = P && !P.dead && !P.down && P.x > side(P.z) + .2 && P.x < 55; if (off && l < 11 && !this.out) { this.out = 1; this.warnT = G.t; G.msg = { a: 'Get on the train', b: 'It leaves without you', t: 3 }; } if (!off) this.out = 0; };
  // the round nobody should miss
  G.onRound = function (r) { const q = rd.call(this, r); if (Train.st === 2 && r === Trip.due && !Train.lv) this.later(3.6, () => { if (Train.st === 2 && !Train.lv) { this.msg = { a: 'Last round in ' + Trip.stopName(), b: 'When it is over, the train leaves', t: 4.5 }; WST.whistle(1, 'whi_short'); } }); return q; }; }
{ const h0 = Net.handle; Net.handle = function (q, k, d) { if (k === 'tauto') { if (this.playing) Train.goNow(1); return; } if (k === 'tbonus') { if (this.playing && +d > 0 && Train.st === 2) Trip.paid(Math.min(3000, d | 0)); return; } if (k === 'tlever') { if (this.playing && !Trip.tu) { Trip.what = 0; Trip.sched = 0; } } return h0.call(this, q, k, d); }; }
// friends hear where we stop and until when, in the number that says what land we are in
{ const i = PPL.out.length - 1, o0 = PPL.out.find(f => /Trip\.tun/.test(String(f))), l0 = PPL.late.find(f => /Trip\.got/.test(String(f))); void i;
  PPL.out[PPL.out.indexOf(o0)] = () => { const a = o0(); a[2] = (a[2] | 0) + 100 * Trip.what + 1000 * (Trip.sched ? 1 : 0) + 10000 * clamp(Trip.due, 0, 9999); return a; };
  PPL.late[PPL.late.indexOf(l0)] = s => { const v = s[8]; if (Number.isFinite(v) && v >= 0) { const w = (v / 100 | 0) % 10; if (w < STOPS.length) Trip.what = w; Trip.sched = (v / 1000 | 0) % 10; Trip.due = Math.floor(v / 10000); s = s.slice(); s[8] = v % 100; } return l0(s); }; }
if (typeof Save !== 'undefined') Save.add('stay', () => [Trip.what, Trip.due, Trip.sched, Trip.seq.slice(-6)], v => { v = Save.list(v); const w = Save.int(v[0], 0, STOPS.length - 1, 0); Trip.what = STOPS[w].ok ? w : 0; Trip.due = Save.int(v[1], 0, 1e4, 0); Trip.sched = v[2] ? 1 : 0; Trip.seq = Save.list(v[3]).filter(k => Number.isInteger(k) && STOPS[k]); if (Train.st === 2 && !Trip.due) Trip.due = G.round + STAY.rounds - 1; /* the ground was laid out before this was known */ if (Train.st === 2) World.setTown(1); Land.wipe(); });
// ---- on the screen: how long she still waits, over the number plate
{ const h0 = UI.hud; UI.hud = function (dt) { h0.call(this, dt); if (this.menu || G.over || G.mode !== 'play' || HU.intro || Train.st !== 2 || !G.P || G.P.dead) return; const q = HU.g || HU, k = (HU.g && HU.g.k) || this.u, l = Train.lv, n = Trip.stay(), t = l > 0 ? 'Leaves in ' + Math.ceil(l) : n > 1 ? 'Leaves after ' + n + ' rounds' : 'Leaves after this round', g = this.g, hot = l > 0 && l < 10.5, x = q.L ?? this.sa.l + 20 * k, y = (q.B ?? this.H - 20 * k) - (q.th ?? 100 * k) * 1.10 - 42 * k, s = 17 * k;
    g.font = '600 ' + s + 'px ' + FONT_T; const w = g.measureText(t).width + 46 * k; this.rr(x - 2 * k, y, w, 30 * k, 6 * k, hot && Math.sin(this.t * 12) < 0 ? 'rgba(150,30,18,.92)' : 'rgba(20,13,9,.80)'); g.fillStyle = '#d9a94e'; const X = x + 15 * k, Y = y + 15 * k; g.beginPath(); g.moveTo(X - 7 * k, Y + 4 * k); g.quadraticCurveTo(X - 5 * k, Y + 2 * k, X - 4.5 * k, Y - 3 * k); g.quadraticCurveTo(X - 4 * k, Y - 8 * k, X, Y - 8 * k); g.quadraticCurveTo(X + 4 * k, Y - 8 * k, X + 4.5 * k, Y - 3 * k); g.quadraticCurveTo(X + 5 * k, Y + 2 * k, X + 7 * k, Y + 4 * k); g.closePath(); g.fill(); g.beginPath(); g.arc(X, Y + 6.5 * k, 2.2 * k, 0, TAU); g.fill(); this.tx(t, x + 30 * k, Y + .5 * k, 17 * k / this.u, l > 0 ? '#ffd58a' : '#f1e6cc', 'left', 0, 0, 0); }; }
