// Tells the levels (they come later, for all maps) when a big one falls and when the story is finished. Does nothing without them
{ const w0 = Bosses.won, t0 = G.tick; let won = 0, kr = 0;
  Bosses.won = function (...a) { w0.apply(this, a); globalThis.ZXP && ZXP.boss(); };
  G.tick = function (...a) { const r = t0.apply(this, a), W = this.won ? 1 : 0, K = typeof KR !== 'undefined' && KR.won ? 1 : 0; if (W && !won) globalThis.ZXP && ZXP.egg(); if (K && !kr) globalThis.ZXP && ZXP.boss(); won = W; kr = K; return r; }; }
