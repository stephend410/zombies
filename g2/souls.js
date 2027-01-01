// A round never runs dry while somebody is out filling a torch. If fewer of the dead are left than the torches still need, the missing ones come too, a few at a time, and near whoever holds it.
// Full, put down or lost: the ones that have not come yet are off the list again and the round ends as it always did. A torch asks for fifteen extra in a whole game at most, so nobody can live off it. The host counts.
const SOUL = { x: 0, cap: [15, 15, 15], T: [], // extras still to come, what each torch may still ask for, who is out with one: [altar, souls missing, who]
  fresh() { this.x = 0; this.cap = [15, 15, 15]; this.T = []; },
  // an ordinary round, and one that is running
  on() { return G.host && !G.over && !(G.wait > 0) && G.round > 0 && !(typeof JAG !== 'undefined' && JAG.s) && !(typeof ENF !== 'undefined' && ENF.s) && !(typeof EG !== 'undefined' && EG.s >= 6 && EG.s < 10) && !(typeof SD !== 'undefined' && (SD.s === 4 || SD.s === 7)); },
  out() { const L = [], P = G.P, a = (n, k, q) => { const m = TCN - Math.max(TC.so[n] | 0, k | 0); if (m > 0 && !(G.al[n] >= ALN) && !TC.pend[n]) L.push([n, m, q]); }; if (P.tc && !P.tc.pb && !P.down && !P.dead) a(P.tc.a, P.tc.n, { id: Net.on ? Net.me : 0, x: P.x, z: P.z, y: P.y, me: 1 }); for (const q of Net.others()) if (q.tcs && !q.down && !q.dead) a(q.tca, q.skT > G.t && q.skA === q.tca ? Math.max(q.tcn, q.skN) : q.tcn, q); return L; },
  tick() { const own = Math.max(0, G.left - this.x); if (!this.on()) { if (this.x) { this.x = 0; G.left = own; } this.T = []; return; }
    const T = this.T = this.out(); let need = 0; for (const [n, m] of T) need += Math.min(m, 9); const live = G.zs.filter(z => !z.b && !z.dog && !z.enf && !z.eb && !z.dying && !z.gone).length, may = T.reduce((s, q) => s + this.cap[q[0]], 0);
    this.x = need ? clamp(need - live - Math.max(0, own - (G.brutes || 0)), 0, may) : 0; G.left = own + this.x; },
  // one of the extra ones has come: it goes on the account of the torch that needs the most
  took() { this.x--; const q = this.T.filter(q => this.cap[q[0]] > 0).sort((a, b) => b[1] - a[1])[0]; if (q) this.cap[q[0]]--; } };
{ const st = G.start, ht = G.hostTick, br = G.beginRound, sp = G.spawn, mx = G.maxFor, ok = G.onKill;
  Object.assign(G, {
    start() { SOUL.fresh(); st.call(this); }, beginRound(r) { SOUL.x = 0; br.call(this, r); },
    hostTick(dt, ...a) { SOUL.tick(); const only = SOUL.x > 0 && this.left <= SOUL.x; if (only && typeof PACE !== 'undefined') PACE.hush = Math.min(PACE.hush, 1); if (only) this.spawnT = Math.min(this.spawnT, 2); const l = this.left; const r = ht.call(this, dt, ...a); if (SOUL.x > 0 && this.left < l && this.left < SOUL.x) SOUL.took(); return r; },
    // the host sees a friend's kill a moment before that friend's own count goes up: it counts at once, or one too many would come
    onKill(z, by, o) { if (this.host && o && o.k === 'torch' && by !== Net.me) { const q = Net.ps.get(by); if (q && q.tcs) { q.skN = Math.max(TC.so[q.tca] | 0, q.tcn | 0, q.skT > this.t && q.skA === q.tca ? q.skN : 0) + 1; q.skA = q.tca; q.skT = this.t + 1.5; } } return ok.call(this, z, by, o); },
    maxFor(...a) { const m = mx.apply(this, a); return SOUL.x > 0 && this.left <= SOUL.x ? Math.min(m, 2 + SOUL.T.length) : m; },
    // the extra ones look for a way in near the one with the torch
    spawn() { if (!(SOUL.x > 0 && this.left <= SOUL.x && SOUL.T.length)) return sp.call(this); const L = SOUL.T.map(q => q[2]), own = Object.prototype.hasOwnProperty.call(this, 'targets'), tg = this.targets; this.targets = function () { const A = tg.call(this), B = A.filter(q => L.some(l => l.me ? q.me : q.id === l.id)); return B.length ? B : A; }; try { return sp.call(this); } finally { if (own) this.targets = tg; else delete this.targets; } } });
}
