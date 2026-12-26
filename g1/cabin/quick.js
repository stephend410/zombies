// Quick fixes that sit on top of everything: a clean slide on every floor, bows that sound heavy and hold one arrow at a time, red eyes instead of red bodies while One Shot runs, and a gentler start to each round.
const QBOW = ['volt', 'pipa', 'rojao', 'berim'];
{ const F = Feel, mk0 = F.make, ls0 = F.list; F.N.slide = 3; Object.assign(F.N, { bowup: 3, bowgo: 3, bowhit: 3 });
  // noise with nothing sharp in it: rounded off twice above f1, thinned below f0. env(u, t) gives its loudness, tone(u) moves the top edge
  F.soft = function (o, R, t, len, f0, f1, g, env, tone) { const S = this.SR, a = Math.max(0, t * S | 0), n = Math.min(o.length - a, len * S | 0); let x = 0, y = 0, z = 0, h = 0, k = 1 - Math.exp(-TAU * f1 / S); const q = 1 - Math.exp(-TAU * f0 / S); for (let i = 0; i < n; i++) { const u = i / n; if (tone && !(i & 63)) k = 1 - Math.exp(-TAU * f1 * tone(u) / S); x += ((R() * 2 - 1) - x) * k; y += (x - y) * k; z += (y - z) * k; h += (z - h) * q; o[a + i] += (z - h) * g * env(u, i / S); } return o; };
  // a slow uneven drift between 1 - d and 1 + d, never quicker than a few times a second
  F.drift = (R, hz, d) => { const P = Array.from({ length: 40 }, () => R() * 2 - 1); return t => { const p = t * hz, i = p | 0, f = p - i, s = f * f * (3 - 2 * f); return 1 + d * lerp(P[i % 40], P[(i + 1) % 40], s); }; };
  // down on one hip: the body lands, cloth and boot drag over the floor in one smooth breath, and it runs out. Each floor has its own weight, top edge, and one thing you know it by
  const SL = { stone: [260, 1500, 1.0], dirt: [180, 950, 1.0], metal: [300, 1700, .8], wood: [200, 1050, .95], plank: [190, 980, .95], tile: [340, 2100, .8], snow: [150, 760, 1.15] };
  F.slide = function (fl, sd) { const R = seeded(sd * 104729 + 5), L = .78 + R() * .06, o = new Float32Array(this.SR * (L + .10) | 0), P = SL[fl] || SL.stone, w = this.drift(R, 7, .22), env = (u, t) => smooth(0, .07, t) * Math.pow(1 - smooth(.35, 1, u), 1.3) * w(t), fall = u => 1 - .45 * u;
    this.md(o, .003, .040, 118, .55, 62, .004); this.soft(o, R, .002, .10, 70, 420, 5, u => smooth(0, .08, u) * (1 - u) ** 2); // the hip comes down
    this.soft(o, R, .02, L, P[0], P[1], 3.4 * P[2], env, fall); this.soft(o, R, .02, L, 60, 240, 3.2, env); // the drag, and the weight under it
    if (fl === 'metal') for (const [f, a] of [[173, .10], [262, .08], [391, .045]]) this.md(o, .05, .24, f, a, undefined, .09);
    if (fl === 'wood' || fl === 'plank') for (let k = 0, t = .11; k < 3; k++, t += .13 + k * .045) { this.md(o, t, .032, (fl === 'plank' ? 128 : 152) * (.94 + R() * .12), .17 - k * .04, undefined, .006); this.soft(o, R, t, .07, 90, 520, 1.3 - k * .3, u => smooth(0, .15, u) * (1 - u) ** 2); } // over the joints
    if (fl === 'snow') { this.soft(o, R, .03, L * .9, 90, 420, 3.4, (u, t) => env(u, t) * w(t * 1.7 + 1)); this.soft(o, R, .16, L * .7, 380, 1250, 1.0, (u, t) => env(u, t) * smooth(.2, .8, w(t * 2.3 + 2) - .3)); } // it packs and piles up in front of you
    if (fl === 'dirt') this.soft(o, R, .05, L * .85, 300, 1300, .9, (u, t) => env(u, t) * w(t * 2 + 1));
    this.soft(o, R, L * .72, .16, 80, 480, 1.2, u => smooth(0, .3, u) * (1 - u) ** 1.5); return this.fit(o, .17); };
  // drawing: wood under load gives a few low creaks, closer and closer together, over the fibres taking the strain
  F.bowup = function (sd) { const R = seeded(sd * 7717 + 3), o = new Float32Array(this.SR * .74 | 0); this.soft(o, R, 0, .70, 160, 620, 1.0, u => smooth(0, .25, u) * (1 - smooth(.82, 1, u)) * (.35 + .65 * u), u => .6 + .7 * u);
    let t = .045 + R() * .02, gp = .100; for (let k = 0; t < .60; k++) { const u = t / .62, f = (152 + 92 * u) * (.96 + R() * .08), g = (.20 + .30 * u) * (.7 + R() * .5); this.md(o, t, .017, f, g, f * .94, .0035); this.md(o, t, .011, f * 2.3, g * .32, f * 2.2, .003); this.soft(o, R, t, .035, 220, 950, g * 2.6, v => smooth(0, .12, v) * (1 - v) ** 2); t += gp * (.75 + R() * .5); gp *= .86; } return this.fit(o, .085); };
  // letting go: two heavy limbs slam forward. All of it sits low and none of it rings: no note may be left hanging, or it turns into a guitar. Then the arrow tears off through the air
  F.bowgo = function (id, sd) { const R = seeded(sd * 5779 + 11), o = new Float32Array(this.SR * .95 | 0), v = .95 + R() * .1; this.md(o, .002, .062, 128 * v, 1.0, 47, .0022); this.md(o, .002, .026, 205 * v, .50, 96, .0018); this.soft(o, R, .001, .13, 90, 520, 9, u => smooth(0, .03, u) * Math.exp(-u * 6)); this.soft(o, R, .001, .045, 300, 1300, 3.2, u => smooth(0, .06, u) * Math.exp(-u * 4)); this.soft(o, R, .026, .09, 80, 360, 4.2, u => smooth(0, .1, u) * (1 - u) ** 2);
    this.soft(o, R, .030, .40, 380, 1500, 2.6, u => smooth(0, .16, u) * (1 - u) ** 2.2, u => 1.25 - .85 * u);
    if (id === 'volt') { const a = new Float32Array(o.length); this.soft(a, R, .02, .46, 500, 2600, 3.4, u => smooth(0, .05, u) * (1 - u) ** 1.6); for (let i = 0, p = 0; i < a.length; i++) { p += (100 - 30 * i / a.length) / this.SR; const c = Math.sin(p * TAU); o[i] += a[i] * (c > 0 ? c * c : 0) + Math.tanh(c * 2.5) * .035 * Math.exp(-i / this.SR * 11) * smooth(0, 400, i); } } // a mains hum let loose
    if (id === 'rojao') { this.soft(o, R, .015, .80, 420, 2300, 2.5, u => smooth(0, .10, u) * (1 - u) ** 1.2, u => .7 + .5 * u); this.md(o, .010, .11, 92, .55, 40, .008); } // a rocket catching
    if (id === 'pipa') { const w = this.drift(R, 34, .85); this.soft(o, R, .03, .62, 260, 1500, 3.4, (u, t) => smooth(0, .08, u) * (1 - u) ** 1.4 * w(t), u => 1.1 - .4 * u); } // paper flapping
    if (id === 'berim') { const w = this.drift(R, 19, .7); this.soft(o, R, .04, .66, 180, 1000, 3.2, (u, t) => smooth(0, .12, u) * (1 - u) ** 1.3 * w(t)); for (let k = 0, t = .10; k < 4; k++, t += .07 + R() * .06) this.md(o, t, .018, 170 + R() * 60, .13, 130, .004); } // vines dragged after it
    return this.fit(o, .40, .95); };
  // and home: a deep knock with weight behind it
  F.bowhit = function (sd) { const R = seeded(sd * 3301 + 7), o = new Float32Array(this.SR * .34 | 0), v = .9 + R() * .2; this.md(o, .001, .040, 165 * v, .95, 62, .0014); this.md(o, .001, .018, 330 * v, .28, 210, .0012); this.soft(o, R, 0, .10, 110, 800, 7, u => smooth(0, .02, u) * Math.exp(-u * 6)); this.soft(o, R, .02, .16, 90, 420, 2.2, u => smooth(0, .1, u) * (1 - u) ** 2); return this.fit(o, .30); };
  F.make = function (key, i) { const [m, q] = key.split('_'); return m === 'bowup' ? this.bowup(i + 1) : m === 'bowgo' ? this.bowgo(q, i + 1) : m === 'bowhit' ? this.bowhit(i + 1) : mk0.call(this, key, i); };
  F.list = function () { const L = ls0.call(this); for (let i = 0; i < 3; i++) { for (const b of QBOW) L.push(['bowgo_' + b, i]); L.push(['bowup', i], ['bowhit', i]); if (globalThis.MAPID === 'cabin') L.push(['slide_snow', i]); } return L; };
  const p0 = Snd.play, ae0 = G.arrowEnd; let up = null;
  const hush = () => { if (!up) return; const [s, g] = up; up = null; try { g.gain.setTargetAtTime(0, Snd.ac.currentTime, .018); s.stop(Snd.ac.currentTime + .12); } catch (e) { } };
  Snd.play = function (k, x, z, p) { const me = x === undefined || x === null, P = G.P;
    if (me && P && k === 'slide') { const fl = floorOf(P.x, P.z, P.y); return F.play('slide_' + (fl === 'dirt' && globalThis.MAPID === 'cabin' ? 'snow' : fl), null, null, .78, F.wet(P.x, P.z)); }
    if (k === 'draw' && P) { hush(); const s = F.play('bowup', null, null, 1, .05); if (s) { const g = this.ac.createGain(); try { const n = s.qOut; if (n) { s.disconnect(); s.connect(g); g.connect(n); up = [s, g]; } } catch (e) { } s.playbackRate.value *= (P.soups.double ? 1.35 : 1) * (P.soups.quick ? 1.3 : 1); } return s; }
    if (k === 'loose' && P) { hush(); const w = P.guns[P.cur]; return F.play('bowgo_' + (w && QBOW.includes(w.id) ? w.id : 'volt'), null, null, .55 + .5 * (p || 0), .16, 1, .03); }
    return p0.call(this, k, x, z, p); };
  { const at0 = Snd.at, py0 = F.play; F.play = function (...a) { let n = null; const own = Object.prototype.hasOwnProperty.call(Snd, 'at') ? Snd.at : null; Snd.at = function (...b) { return n = at0.apply(this, b); }; try { const s = py0.apply(this, a); if (s) s.qOut = n; return s; } finally { if (own) Snd.at = own; else delete Snd.at; } }; }
  G.arrowEnd = function (q) { if (q && !q.qh) { q.qh = 1; F.play('bowhit', q.x, q.z, .8 + .4 * (q.ch || 0), .12, .8); } return ae0.call(this, q); };
  F.bowHush = hush;
}
// ---- one arrow at a time: a bow has a quiver and no magazine. All its arrows are counted together, and there is never anything to reload
{ const mg = G.magOf, rs = G.resOf, rl = G.reload; Object.assign(G, {
  magOf(w) { return GUNS[w.id].bow ? mg.call(this, w) + rs.call(this, w) : mg.call(this, w); }, resOf(w) { return GUNS[w.id].bow ? 0 : rs.call(this, w); },
  reload(w, g) { if (w && GUNS[w.id].bow) return; return rl.call(this, w, g); } }); }
// ---- One Shot: two small red lights where the eyes are. The bodies keep their own colors
const redEyes = (V, z, b, far) => { if (far > 45 || !b[2]) return; const k = .85 + .15 * Math.sin(G.t * 7 + z.sd * 40), g = 1 + Math.min(1.6, far * .06); for (const s of [-1, 1]) { const p = M.pt(b[2], s * .0318, 1.6462, -.100); V.R.part(p[0], p[1], p[2], .016 * g, 3.4 * k, .22, .10, 1, 0, 0, 0, 0); V.R.part(p[0], p[1], p[2], .060 * g, 1.5 * k, .06, .03, .42, 0, 0, 0, 0); } };
// ---- a round opens with a breath and a few of them, and builds from there. Once it is going it comes a little quicker than before, so a round is no easier and no longer
{ const mx = G.maxFor, gp = G.gapFor, br = G.beginRound; Object.assign(G, {
  maxFor(r, n, t) { const m = mx.call(this, r, n, t); return Math.max(Math.min(m, 3 + n), Math.round(m * lerp(.35, 1, smooth(0, 16, t)))); },
  gapFor(r) { const t = this.rT || 0; return gp.call(this, r) * (t < 14 ? lerp(1 + .9 * clamp((r - 1) / 5, 0, 1), 1, smooth(0, 14, t)) : lerp(1, .85, smooth(14, 30, t))); },
  beginRound(r) { br.call(this, r); this.spawnT = Math.max(this.spawnT, r > 1 ? 2.4 : 1.2); } }); }
// ---- while the Enforcer is in the cabin the music steps back and lets his engine and his saw through
if (typeof ENF !== 'undefined') { const t0 = Mus.tick; let c = 0; Mus.tick = function (dt) { t0.call(this, dt); if (G.mode === 'play' && ENF.s > 0 && ENF.s < 4) { if ((c -= dt) <= 0) { c = .5; this.dip(.62, .9); } } else c = 0; }; }
// The big one of rounds 6, 12, 18 comes out of the ground only, and well away from you. With nothing but the first rooms open there is no such place, and the round waited for him for ever.
// After three seconds without a place for him the others come instead. He still comes as soon as there is one.
{ const s0 = G.spawn; let t0 = -1; G.spawn = function () { if (s0.call(this)) { t0 = -1; return true; } if (!(this.brutes > 0)) return false; if (t0 < 0 || this.t < t0 || this.t - t0 > 8) t0 = this.t; if (this.t - t0 < 3) return false; const b = this.brutes; this.brutes = 0; try { return s0.call(this); } finally { this.brutes = b; } }; }
