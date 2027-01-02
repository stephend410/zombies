// What a zombie leaves behind comes out of a bag: every kind turns up before any comes back, and ammo is in there twice, so no game goes by without it. Shared by every map; load it after everything else that touches drops. Host only.
const BAG = { L: [], last: '', since: 0, AMMO: 4, // rounds without ammo before the next drop has to be it
  fresh() { this.L = []; this.last = ''; this.since = 0; },
  next() { const K = Object.keys(DROPS).filter(k => k !== 'forge'); if (!this.L.length) { const L = [...K, 'ammo']; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } this.L = L; }
    let i = this.L.findIndex(k => k !== this.last); if (i < 0) i = 0; if (this.since >= this.AMMO && this.last !== 'ammo') { const a = this.L.indexOf('ammo'); if (a < 0) return this.last = 'ammo'; i = a; } return this.last = this.L.splice(i, 1)[0]; } };
{ const md = G.maybeDrop, mk = G.mkDrop, st = G.start, br = G.beginRound; let on = 0; Object.assign(G, {
  start(...a) { BAG.fresh(); return st.apply(this, a); },
  beginRound(...a) { BAG.since++; return br.apply(this, a); },
  maybeDrop(z, ...a) { const n = this.dropsRound; on = 1; try { const r = md.call(this, z, ...a); if (this.dropsRound === n && n < 4 && BAG.since >= BAG.AMMO && Math.random() < .07) { this.dropsRound++; this.mkDrop('ammo', z.x, z.z); } return r; } finally { on = 0; } }, // four rounds without ammo: it soon turns up
  mkDrop(k, ...a) { if (on && k !== 'forge') k = BAG.next(); if (k === 'ammo') BAG.since = 0; return mk.call(this, k, ...a); }, // the ones a map places itself stay what they are
}); }
