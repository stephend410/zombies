// Anywhere that looks like there's room to walk is room to walk.
// Where the Mystery Box isn't, a pallet with two low crates stands: only the crates are in your way there, not the whole length of the box. When the box comes, its place is full again.
const OPN = { L: null, at: 0,
  find() { for (const o of World.ups) if (Math.abs(o.x + 25.7) < .01 && Math.abs(o.z - 9) < .01) o.hz = .75; // the stack of boxes under the Backhand is shorter than what stopped you
    for (const o of World.solids) if (o.t === 'b' && Math.abs(o.x + 18.42) < .01 && Math.abs(o.z + 44.75) < .01) { o.x = -18.1; o.hx = .2; } // the gun cabinet in O Ninho hangs flat on its wall
    this.L = SPOTS.filter(s => s.k === 'crate').map(s => ({ s, o: World.solids.find(o => o.t === 'b' && Math.abs(o.x - s.x) < .01 && Math.abs(o.z - s.z) < .01 && o.h === 1) })).filter(q => q.o).map(q => { const c = Math.cos(FACE[q.s.f]), n = Math.sin(FACE[q.s.f]), w = Math.abs(c) > .5; return { s: q.s, o: q.o, full: [q.o.x, q.o.z, q.o.hx, q.o.hz, 1], low: [q.s.x - .12 * c + .04 * n, q.s.z + .12 * n + .04 * c, w ? .76 : .38, w ? .38 : .76, .66] }; }); },
  set(b) { if (!this.L || this.W !== World.solids) { this.W = World.solids; this.find(); } this.at = b; for (const q of this.L) { const v = !b || q.s === b ? q.full : q.low, o = q.o; o.x = v[0]; o.z = v[1]; o.hx = v[2]; o.hz = v[3]; o.h = v[4]; } } };
{ const t0 = G.tick; G.tick = function (dt) { const c = this.crates && this.crates[0], b = c ? c.s : null; if (b !== OPN.at || OPN.W !== World.solids) OPN.set(b); return t0.call(this, dt); }; }
