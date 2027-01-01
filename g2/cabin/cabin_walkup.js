// Small things are yours when you walk up to them: no button, no holding, no hands in the way. Never through a wall, a closed door or a floor.
// And the places to dig: worked out on the map as it is, new ones every round, always where somebody can get to now.
const Walk = {
  R: 1.55, RD: 1.35, // how near you have to come: to something that lies about, to a place to dig
  WAIT: .9,          // if one of these is within reach of the button for this long and still not yours, the button is offered after all
  // places to dig: how many there are at most (the first, and for each teammate more), how many lie there when the game begins, seconds between two new ones, rounds until an old one is snowed over, how far from everybody a new one appears
  MOST: 6, PER: 2, FIRST: 4, EVERY: [12, 22], OLD: 3, FAR: 9,
  ZONE: { yard: 3, drive: 2, side: 2, woods: 5 }, // how often in each place
  AUTO: ['part', 'dgp', 'dgs', 'dgh', 'rein', 'gbcut', 'sytag'],
  ask: {}, seen: null, sT: 0, hi: 0, // hi: what falls now falls upstairs (1) or not (-1)
  // near enough, on the same floor, and nothing between you and it
  at(x, z, y, r, up = 1.25) { const P = G.P; if (Math.abs(P.x - x) > r || Math.abs(P.z - z) > r || hypot(P.x - x, P.z - z) > r || Math.abs(P.y - y) > up) return false; return this.clear(P, x, z, y); },
  clear(P, x, z, y) { const W = World, h = Math.max(P.y, y); return !W.wallLine(P.x, P.z, x, z, h + .45, 0, 1) && !W.wallLine(P.x, P.z, x, z, h + 1.2, 0, 1); },
  once(k) { if (this.ask[k] > G.t) return false; this.ask[k] = G.t + 1.2; return true; }, // a guest asks the host: not every frame
  tick() {
    const P = G.P, S = DG.S, W = World; if (!P || P.down || P.dead || G.over || HU.intro || G.mode !== 'play') return; const R = this.R;
    for (const id in PARTS) { if (G.have[id] || PARTS[id].set === 'macaw' || !G.partOut(id)) continue; const [x, z, y] = G.partAt(id); if (this.at(x, z, y ?? W.H(x, z, 0), R)) G.gotPart(id, true); }
    if (S) {
      for (const l of S.L) if (!G.have[l[0]] && this.at(l[1], l[2], l[3], R)) { G.gotPart(l[0], true); S.L = S.L.filter(q => q !== l); break; }
      if (!P.shv) DG.stands().forEach((i, k) => { const q = DG.SHV[i]; if (!P.shv && !(S.sh >> k & 1) && this.at(q[0], q[1], W.H(q[0], q[1], 0), R) && this.once('shv')) DG.ask('shv', k); });
      else { const C = DG.cand(); for (const [i] of S.D) { const c = C[i]; if (c && this.at(c[0], c[1], c[2], this.RD) && this.once('dig' + i)) DG.ask('dig', i); } }
      const w = P.guns.find(w => w.id === 'macaw'); if (w && S.own === DG.me() && (w.res < G.resOf(w) || w.mag < G.magOf(w))) DG.PILES.forEach(([x, z], i) => { if (S.P[i] <= G.t && this.at(x, z, W.H(x, z, 0), R) && this.once('pile' + i)) { DG.ask('pile', i); S.P[i] = G.t + DG.PILET; this.pack(w); } });
      if (S.q === 0 && S.own === DG.me()) { const h = DG.hatAt(); if (this.at(h[0], h[2], h[1] - .7, R + .15) && this.once('hat')) DG.ask('hat'); }
    }
    if (typeof RD !== 'undefined') RD.spots().forEach((s, i) => { if (!RD.has(i) && this.at(s[0], s[2], s[1], R) && this.once('rd' + i)) RD.get(i, 1); });
    if (typeof GB !== 'undefined' && GB.S && GB.S.s === 0) { const p = GB.spot(); if (this.at(p[0], p[2], p[1], R) && this.once('cut')) GB.ask('cut'); }
    if (typeof SA !== 'undefined' && SA.s === 5) SA.spots().forEach((p, i) => { if (!(SA.pm >> i & 1) && this.at(p[0], p[2], p[1], R) && this.once('sa' + i)) { if (!G.host) SA.pend.push([i, G.t]); SA.ask('part', i); } });
    if (typeof Silly !== 'undefined' && Silly.at && this.at(Silly.at[0], Silly.at[2], Silly.at[1], R, 1.6) && this.once('tag')) Silly.ask('tag');
  },
  pack(w) { const m = G.magOf(w), r = G.resOf(w), n = Math.min(DG.PACK, m - w.mag + r - w.res); w.res += n; if (w.res > r) { w.mag = Math.min(m, w.mag + w.res - r); w.res = r; } G.pops.push({ v: n, t: 0, x: 0 }); Snd.play('gfpack'); Snd.play('mag2'); },
  // ---- where things stand outside: chosen on the finished map, the same on every device
  lay0() {
    if (this.laid) return; this.laid = 1; const W = World; if (!W.rch) W.mapReach(); const P0 = DG.PILES, S0 = DG.SHV; DG.PILES = []; DG.SHV = S0.filter(q => q[3]); DG.C = null; const C = DG.cand().slice(), by = a => C.filter(c => c[3] === a), used = [], in_ = S0.filter(q => q[3]), d2 = (c, L) => L.reduce((m, q) => Math.min(m, hypot(q[0] - c[0], q[1] - c[1])), 99);
    const take = (L, first, gap) => { let b = null, m = -1; for (const c of L) { const d = d2(c, used), v = first ? (d > gap ? 200 - hypot(c[0] - first[0], c[1] - first[1]) : 0) : d; if (v > m + 1e-6) { m = v; b = c; } } if (b) used.push(b); return b; }, any = C.length ? C : P0.map(p => [p[0], p[1], W.H(p[0], p[1], 0), 0]);
    const pick = (a, n, firsts = []) => { const L = by(a), o = []; for (let i = 0; i < n; i++) { const c = take(L.length ? L : any, firsts[i], 4); if (c) o.push(c); } return o; };
    // shovels first, two of them close to where everybody starts
    const sh = [...pick(AR.yard, 2, [[-7, 42.5], [8, 42]]), ...pick(AR.drive, 1), ...pick(AR.side, 1), ...pick(AR.woods, 2, [[0, -12]])]; DG.SHV = [...sh.map((c, i) => [c[0], c[1], hash2(i, 3, 17) * 1.6 - .8, 0]), ...in_]; this.inN = in_.length; this.outN = sh.length;
    DG.PILES = [...pick(AR.yard, 3), ...pick(AR.drive, 2), ...pick(AR.side, 2), ...pick(AR.woods, 3, [[POND[0] + 11, POND[1]]])].map(c => [c[0], c[1]]); DG.C = null; this.by = null; DG.st4 = DG.stS = undefined;
    // a sled part that would lie where nobody can stand any more goes to the nearest corner that is left
    if (typeof RD !== 'undefined') for (const k in PARTS) if (PARTS[k].set === 'shield') PARTS[k].at = PARTS[k].at.map(p => { const y = p[2] ?? W.H(p[0], p[1], 0); for (let a = 0; a < 16; a++) for (const r of [0, .5, 1, 1.35]) { const x = p[0] + Math.cos(a * TAU / 16) * r, z = p[1] + Math.sin(a * TAU / 16) * r; if (Math.abs(W.H(x, z, y) - y) < .5 && W.reach(x, z) && W.free(x, z, W.H(x, z, y), .34) && this.clear({ x, z, y: W.H(x, z, y) }, p[0], p[1], y)) return p; } let b = null, m = 1e9; for (const L of Object.values(RD.nooks())) for (const c of L) { const d = hypot(c[0] - p[0], c[2] - p[1]) + Math.abs(c[1] - y) * 6; if (d < m) { m = d; b = c; } } return b ? [b[0], b[2], b[1]] : p; });
  },
  // ---- the host lays out new places to dig, a few at a time
  born: {}, gone: [], q: 0, qT: 0,
  most() { return Math.min(12, this.MOST + this.PER * Net.count()); },
  round(r) {
    const S = DG.S, C = DG.cand(), who = [G.P, ...Net.others()]; if (!S || !C.length) return; if (r <= 1 || !Object.keys(this.born).length && !S.D.length) { this.born = {}; this.gone = []; }
    S.D = S.D.filter(([i]) => { const b = this.born[i] ??= r; return r - b < this.OLD || who.some(q => hypot(q.x - C[i][0], q.z - C[i][1]) < 22); }); if (who.some(q => q === G.P ? !q.shv : !(q.dgs & 1))) S.sh = 0; // somebody is still without a shovel: the stands are filled up again
    this.q = Math.max(0, this.most() - S.D.length); this.qT = 4; if (S.D.length < 2) for (let i = S.D.length; i < this.FIRST && this.q > 0; i++) { this.put(i < 2 && r < 4 ? AR.yard : -1); this.q--; } DG.send();
  },
  put(a0 = -1) {
    const S = DG.S, C = DG.cand(), W = World, who = [G.P, ...Net.others()].filter(q => !q.dead), f = this.f ||= new Uint16Array(W.N * 2), dk = W.doorOpen.join(''); if (this.fk !== dk) { this.fk = dk; if (!W.nav) W.renav(); W.flow(.5, 43.5, f, YD); } // where people can get to from the start through the doors that are open now: worked out again only when a door opens
    const nA = {}, cap = Math.ceil(this.most() * .5), D = S.D.map(d => C[d[0]]); for (const c of D) nA[c[3]] = (nA[c[3]] || 0) + 1; const Z = Object.entries(this.ZONE).map(([k, w]) => [AR[k], w]).filter(([a]) => (a0 < 0 || a === a0) && (nA[a] || 0) < cap); const by = this.by ||= C.reduce((o, c, i) => ((o[c[3]] ||= []).push(i), o), {});
    const good = i => { const c = C[i]; return f[W.node(c[0], c[1], c[2])] < 60000 && !this.gone.includes(i) && D.every(q => hypot(q[0] - c[0], q[1] - c[1]) > 6.5) && who.every(q => hypot(q.x - c[0], q.z - c[1]) > this.FAR) && !(typeof Arrows !== 'undefined' && Arrows.near(c[0], c[1], 1.7)); };
    let i = -1; while (Z.length && i < 0) { let v = Math.random() * Z.reduce((s, q) => s + q[1], 0), z = Z.findIndex(q => (v -= q[1]) < 0); if (z < 0) z = 0; const L = by[Z[z][0]] || []; for (let t = 0; t < 40 && L.length && i < 0; t++) { const j = pick(L); if (good(j)) i = j; } if (i < 0) Z.splice(z, 1); } if (i < 0) return false; S.D.push([i, Math.random() * 3 | 0]); this.born[i] = G.round; this.gone.push(i); if (this.gone.length > 14) this.gone.shift(); return true;
  },
  host(dt) { if (this.q <= 0 || G.over) return; this.qT -= dt; if (this.qT > 0) return; this.qT = rnd(...this.EVERY); if (DG.S.D.length < this.most() && this.put()) { this.q--; DG.send(); } },
  hide(n, dt) { if (!n || !this.AUTO.includes(n.k)) { this.sT = Math.max(0, this.sT - dt); return n; } const k = n.k + (n.id || ''); if (this.seen !== k) { this.seen = k; this.sT = 0; } this.sT += dt; return this.sT > this.WAIT ? n : null; },
};
// two shovels in the yard's first minute: one there, one indoors, one further out, and one more in the yard for the fourth player
DG.newDigs = r => Walk.round(r);
DG.stands = function () { if (this.stS === G.seed && this.st4) return this.st4; this.stS = G.seed; const h = k => hash2(G.seed, k, 61), o = Walk.outN || 6, n = Walk.inN || 2; return this.st4 = [0, o + (h(2) * n | 0), 1, 2 + (h(3) * (o - 2) | 0)]; };
DG.spare = function () { return this.S ? this.stands().filter((i, k) => !(this.S.sh >> k & 1)).map(i => this.SHV[i]) : []; };
DG.roll = function () { const L = this.late() && G.built.macaw !== 1 && this.pool().length, W = [['piece', L ? 14 : 0], ['perk', G.round >= 8 ? 3 : 0], ['power', 28], ['pts', 38], ['dead', 13], ['boom', 8]]; let v = Math.random() * W.reduce((a, q) => a + q[1], 0); for (const [k, w] of W) if ((v -= w) < 0) return k; return 'pts'; }; // you no longer choose to dig: fewer nasty surprises than before
{
  const s0 = G.start, p0 = G.playerTick, h0 = G.hostTick, n0 = G.near, d0 = G.dropTick, m0 = G.maybeDrop, k0 = G.mkDrop, c0 = G.chew, sh0 = DG.show, hd = Net.handle; let dtL = 0, nT = -1;
  DG.show = function (d) { sh0.call(this, d); if (Array.isArray(d) && d[0] === 'dug') { const c = this.cand()[d[1] | 0]; if (c) { Snd.play('dgcut', c[0], c[1]); Snd.play('dgtoss', c[0], c[1]); } } };
  Object.assign(G, {
    start(...a) { Walk.lay0(); Object.assign(Walk, { born: {}, gone: [], q: 0, qT: 0, ask: {}, seen: null, sT: 0 }); return s0.apply(this, a); },
    playerTick(dt) { p0.call(this, dt); Walk.tick(); },
    hostTick(dt) { h0.call(this, dt); if (DG.S) Walk.host(dt); },
    near() { dtL = clamp(this.t - nT, 0, .1); nT = this.t; return Walk.hide(n0.call(this), dtL); },
    // power-ups know which floor they lie on, and wait there for somebody who can really touch them
    maybeDrop(z) { Walk.hi = z.y > HI - .85 ? 1 : -1; try { m0.call(this, z); } finally { Walk.hi = 0; } },
    chew(...a) { Walk.hi = this.P.y > HI - .85 ? 1 : -1; try { return c0.apply(this, a); } finally { Walk.hi = 0; } },
    mkDrop(k, x, z) { k0.call(this, k, x, z); const d = this.drops[this.drops.length - 1], q = World.ci(x, z); if (!d || q < 0 || !World.deck[q]) return; let h = Walk.hi; if (!h) { let m = 3.5; for (const o of [...this.zs, ...this.dead, this.P, ...Net.others()]) { const e = hypot(o.x - x, o.z - z); if (e < m) { m = e; h = o.y > HI - .85 ? 1 : -1; } } } if (h > 0 && d.ely === undefined) { d.ely = HI; Net.ev('dropy', d.id); } },
    dropTick(dt) { const P = this.P, L = this.drops, far = L.filter(d => { if (hypot(P.x - d.x, P.z - d.z) > 1.8) return false; const y = d.ely ?? World.H(d.x, d.z, 0); return Math.abs(P.y - y) > 1.6 || !Walk.clear(P, d.x, d.z, y); }); if (!far.length) return d0.call(this, dt); this.drops = L.filter(d => !far.includes(d)); d0.call(this, dt); for (const d of far) d.t += dt; this.drops.push(...far.filter(d => d.t < 28)); },
  });
  Net.handle = function (q, k, d) { if (k === 'dropy') { const o = typeof d === 'string' && G.drops.find(o => o.id === d); if (o && o.ely === undefined) o.ely = HI; return; } return hd.call(this, q, k, d); };
}
