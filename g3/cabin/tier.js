// You always hear that a gun has been through the upgrade machine: every shot gets a bright electric crack on top of its own voice, the same kind on every gun, so nobody has to look.
// I the crack and a ring of metal tuned to the gun, II the air tears open with it, III the ground drops away and the crack comes back from far off. Fast guns get it shorter and lighter, so it never turns into mud.
const TIER = { key(id) { let h = 5; for (const c of id) h = (h * 33 + c.charCodeAt(0)) >>> 0; return 98 * Math.pow(2, [0, 2, 3, 5, 7, 8, 10, 12][h % 8] / 12); }, n: 0,
  say(w, g, x, z) { const u = clamp(w.up | 0, 0, 3); if (!u || g.quiet && u < 2 || g.bow) return; Snd.play('tier', x, z, { u, f: this.key(w.id), q: clamp(60 / (g.rpm || 300) / .2, .28, 1), v: g.quiet ? .45 : 1 }); } };
if (Snd.MIX) Snd.MIX.tier = [1, .3, 1, .03];
Object.assign(FX, { tier(s, t, at, p) { if (!p || !p.u) return; const { u, f, q, v } = p, L = .55 + .45 * q, o = at((.62 + .05 * u) * v * (.84 + .16 * q), .16 + .14 * u * q), k = f / 98, z = 1 + (TIER.n++ % 3 - 1) * .035;
  const zip = (t, g, len) => { s.tone(o, t, len, 3900 * k ** .25 * z, g, 'sawtooth', 360, .001); s.tone(o, t, len * 1.15, 2650 * k ** .25 * z, g * .9, 'square', 240, .001); s.tone(o, t, len * .8, 6200 * z, g * .5, 'triangle', 1100, .001); };
  zip(t, .34, .075 + .075 * q); s.noise(o, t, .03 + .03 * q, 7200, .55, 'bandpass', 2600, 1.2); s.tone(o, t, .15 * L, 150 - u * 14, 1, 'sine', 42 - u * 5);
  s.tone(o, t + .012, .34 * L, f * 8.02, .20, 'triangle', f * 7.8); s.tone(o, t + .012, .40 * L, f * 12.05, .11, 'sine', f * 11.9);
  if (u > 1) { s.noise(o, t + .006, .28 * L, 900, .60, 'bandpass', 4200, 1.6); s.tone(o, t, .24 * L, f * 4, .15, 'sawtooth', f * 1.5); }
  if (u > 2) { s.tone(o, t, .42 * L, 92, .95, 'sine', 24); s.tone(o, t + .02, .55 * L, f * 3, .16, 'triangle', f * 1.49, .02); s.noise(o, t + .05, .60 * L, 1500, .30, 'lowpass', 120); if (q > .5) zip(t + .11, .12, .13); } } });
{ const f0 = G.fire; G.fire = function (w, g, ...a) { const n = this.stats.shots, r = f0.call(this, w, g, ...a); if (w && w.up > 0 && this.stats.shots !== n) TIER.say(w, g, null, null); return r; }; }
