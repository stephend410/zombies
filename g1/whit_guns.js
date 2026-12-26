// How hard ordinary guns hit an ordinary zombie, on top of data.js and the upgrade levels in levels.js. A plain gun carries you to about round 12, the first upgrade to 20, the second to 30, and the third still counts at 40.
// It works on the hit, not on the gun: the Enforcer, the last boss and the jaguars have their own balance and feel nothing of it. Bows, birds, horns, launchers, blades and Sussurro are not in here either.
const GPOW = { // not upgraded, level I, II, III
  M: { rivet: [1.9, 1.9, 1.9, 1.9], hustle: [1.4, 1.4, 1.7, 1.9], viper: [2.2, 2.2, 2.4, 2.7], twins: [2, 2, 2.2, 2.6], gold50: [1.4, 1.4, 1.7, 2.1], patrol: [1.9, 1.7, 2.1, 2.4],
    stitcher: [2.5, 2.4, 2.7, 2.8], wasp: [2.7, 2.5, 2.7, 2.7], hummer: [2.5, 2.4, 2.8, 3.3], drumline: [2.1, 2.2, 2.5, 2.9], hush: [2.1, 2.2, 2.5, 2.8],
    switchback: [2, 2, 2.1, 2.6], rattler: [1.9, 1.9, 2.2, 2.5], kingfisher: [2, 2, 2.1, 2.5], skimmer: [2, 2, 2.2, 2.6], longshore: [2.2, 2.3, 2.5, 3.2],
    kettle: [1.9, 1.9, 2.2, 2.6], landslide: [2, 2, 2.3, 2.7], needle: [1.5, 1.5, 1.9, 2.2],
    gaff: [1.9, 1.7, 2, 2.5], barnacle: [1.7, 1.7, 1.9, 2.4], backhand: [1.7, 1.6, 1.9, 2.2], hail: [1.9, 2, 2.3, 2.6] },
  HEAD: { sniper: 1.35, shotgun: 1 }, head: 1.15, // and a head is worth more still
  w: null, m: 0, car: 0, off: 0,
  mul(z, o) { const w = this.w; if (this.off || !w || o.k !== 'gun' || !z || z.eb || z.enf || z.dog === 1) return 1; const L = this.M[w.id]; if (!L) return 1; const c = GUNS[w.id].cls, k = L[clamp(w.up | 0, 0, 3)] * (o.head ? this.HEAD[c] || this.head : 1); return 1 + (k - 1) * smooth(1, 8, G.round); }, // the first rounds stay as they were
};
{ const f0 = G.fire, h0 = G.hurtZ, p0 = G.pay, s0 = G.start; Object.assign(G, {
  start() { GPOW.w = null; GPOW.m = GPOW.car = 0; s0.call(this); },
  fire(w, g, free) { const o = GPOW.w; GPOW.w = w; try { return f0.call(this, w, g, free); } finally { GPOW.w = o; } },
  // fewer, harder hits must not make anybody poorer: a hit pays for as many of the old ones as it is worth, and never for more health than the zombie had left
  hurtZ(z, d, o = {}) { const k = GPOW.mul(z, o); if (k === 1 || !(d > 0)) return h0.call(this, z, d, o); if (!o.quiet) { const n = Math.max(0, z.hp) / d; GPOW.m = this.wfx('glass') ? 1 : k < n ? k : Math.max(1, Math.ceil(n - .001)); } try { return h0.call(this, z, d * k, o); } finally { GPOW.m = 0; } },
  pay(n, ...a) { const m = GPOW.m; if (!m) return p0.call(this, n, ...a); GPOW.m = 0; const v = n * m + GPOW.car, r = Math.max(10, Math.floor(v / 10 + 1e-6) * 10); GPOW.car = clamp(v - r, 0, 10); return p0.call(this, r, ...a); },
}); }
