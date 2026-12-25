// Boots on fine sand, heard from inside a suit; and the tune the supply box plays out here.
// ---- sand ----
FLOORS.length = 0; FLOORS.push('sand', 'metal'); // what there is to step on here
{ const F = Feel, hit0 = F.hit, make0 = F.make; Object.assign(F.N, { walk: 9, run: 9, soft: 5, land: 4, slide: 3 });
  // everything through a helmet: the top rounded off, twice
  F.dull = function (o, f) { let x = 0, y = 0; const k = 1 - Math.exp(-TAU * f / this.SR); for (let i = 0; i < o.length; i++) { x += (o[i] - x) * k; y += (x - y) * k; o[i] = y; } return o; };
  // one part of a boot sinking in. It gives way instead of knocking: slow to start, no click, grains sliding past each other
  F.hit = function (o, R, fl, t, w, b) { if (fl !== 'sand') return hit0.call(this, o, R, fl === 'plank' || FLOORK[fl] ? fl : 'dirt', t, w, b); const v = () => .88 + R() * .24;
    this.md(o, t, .042, 86 * v(), .34 * w, 52, .010); this.nz(o, R, t, .20, .042, 170 * v(), 1.15 * w, 'bp', .7, .014); this.nz(o, R, t + .004, .20, .046, 520 * v(), 1.2 * b, 'bp', .5, .020, 300);
    this.gr(o, R, t + .004, .15, 1500, 300, 1500, .38 * b, u => Math.min(1, u * 4.5) * Math.pow(1 - u, 1.5), .0034); };
  const FLOORK = { stone: 1, dirt: 1, metal: 1, wood: 1, tile: 1 };
  // the suit: cloth over cloth, a breath of it with every stride
  const rustle = (o, R, t, len, g) => { const n = Feel.SR, a = new Float32Array(o.length); Feel.nz(a, R, t, len, 9, 900, 1, 'bp', .55, .02, 620); const p = R() * 6, q = 17 + R() * 9; for (let i = t * n | 0, e = Math.min(a.length, (t + len) * n | 0); i < e; i++) { const u = (i / n - t) / len; o[i] += a[i] * g * Math.pow(Math.sin(Math.PI * u), 1.6) * (.6 + .4 * Math.sin(u * q + p)); } };
  const WANT = { soft: .036, walk: .058, run: .070, land: .120, drop: .19 };
  F.make = function (key, i) { const [m, fl] = key.split('_'); if (fl !== 'sand') return make0.call(this, key, i); const R = seeded((i + 1) * 9173 + m.length * 577), S = this.SR;
    if (m === 'slide') { const L = .95, o = new Float32Array(S * (L + .1) | 0), r = new Float32Array(o.length); this.hit(o, R, fl, .004, 1.2, .6); this.nz(r, R, .01, L, .40, 760, 1, 'bp', .45, .07, 300); this.nz(r, R, .01, L, .42, 190, .9, 'bp', .6, .06, 130); this.gr(r, R, .03, L * .9, 1500, 220, 1000, .16, u => Math.min(1, u * 9) * Math.pow(1 - u, 1.2), .0034); let y = 0; for (let k = 0; k < r.length; k++) { y += ((R() * 2 - 1) - y) * .003; o[k] += r[k] * clamp(1 + y * 9, .5, 1.5); } this.hit(o, R, fl, L * .78, .4, .4); return this.fit(this.dull(o, 1500), .105); }
    const big = m === 'drop', o = new Float32Array(S * (big ? .70 : m === 'land' ? .55 : .46) | 0);
    if (m === 'soft') { this.hit(o, R, fl, .012, .4, .34); this.hit(o, R, fl, .12 + R() * .03, .3, .28); rustle(o, R, .02, .24, .05); }
    else if (m === 'walk' || m === 'run') { const run = m === 'run', g = run ? .062 + R() * .020 : .110 + R() * .030, h = .85 + R() * .3; this.hit(o, R, fl, .003, h * (run ? 1.15 : .95), run ? .80 : .66); this.hit(o, R, fl, .003 + g, h * (run ? .60 : .42), run ? .78 : .60); rustle(o, R, .02, run ? .26 : .30, run ? .13 : .07); }
    else { this.hit(o, R, fl, .003, big ? 1.8 : 1.3, .9); this.hit(o, R, fl, .024 + R() * .02, big ? 1.4 : 1, .8); this.nz(o, R, .02, big ? .55 : .36, .11, 380, .5, 'bp', .5, .05, 240); rustle(o, R, .06, .34, .16); if (big) this.hit(o, R, fl, .16, .6, .5); }
    return this.fit(this.dull(o, 2200), WANT[m]); }; }
{ const f0 = floorOf; floorOf = function (x, z, y) { return f0(x, z, y) === 'dirt' ? 'sand' : 'metal'; }; }
// ---- the box: a few glass notes a long way apart, and their echo going off over the plain ----
{ const F = Feel, mk = F.make, ls = F.list; F.N.marbox = 1; const NOTES = [[.05, 587.33, 1], [.80, 880, .8], [1.55, 1318.5, .7], [2.30, 1046.5, .75], [3.05, 1396.9, .6], [3.75, 1760, .8], [3.75, 1174.7, .5], [3.75, 587.33, .7]];
  F.make = function (key, i) { if (key !== 'marbox') return mk.call(this, key, i); const S = this.SR, L = 8.4, d = new Float32Array(S * L | 0), R = seeded(77);
    for (const [t, f, g] of NOTES) { for (const [m, a, k, q] of [[1, .50, 1.15, .010], [1.004, .30, 1.4, .016], [2.005, .16, .70, .006], [2.76, .10, .42, .003], [5.40, .035, .16, .002]]) if (f * m < 9000) this.md(d, t, k * Math.pow(700 / f, .35), f * m * (1 + (R() - .5) * .0008), a * g, undefined, q); this.md(d, t, 1.0, f / 4, .20 * g, undefined, .09); }
    // a low bed that swells under it and is gone before the gun is yours
    for (const f of [73.42, 110, 146.83]) for (const e of [-.0025, .003]) { let p = R() * 6; const n = Math.min(d.length, 5.4 * S | 0); for (let j = 0; j < n; j++) { p += TAU * f * (1 + e) / S; d[j] += Math.sin(p) * .055 * Math.pow(Math.sin(Math.PI * j / n), 2); } }
    // the echo comes back duller each time
    const D = .52 * S | 0; let y = 0; const o = Float32Array.from(d); for (let j = D; j < o.length; j++) { y += (o[j - D] - y) * .30; o[j] += y * .56; } const D2 = .347 * S | 0; for (let j = o.length - 1; j >= D2; j--) o[j] += o[j - D2] * .16; const n = S * 1.6 | 0; for (let j = 0; j < n; j++) o[o.length - 1 - j] *= j / n; return this.fit(o, .115, .8); };
  F.list = function () { return [...ls.call(this), ['marbox', 0]]; };
  const p0 = Snd.play; Snd.play = function (k, x, z, p) { if (k !== 'boxtune') return p0.call(this, k, x, z, p); if (!Cfg.snd || !this.ac || this.ac.state === 'suspended') return; this.count.boxtune = (this.count.boxtune || 0) + 1; const s = this.ac.createBufferSource(); s.buffer = F.clip('marbox', 0); s.connect(this.at(x, z, .95, .30, .5)); s.start(this.ac.currentTime); return s; }; }
// ---- a perk on its way down: a warning horn over the whole plain, then a scream that sinks and swells, and the slam ----
const SKY = { play(key, x, z, g, wet, carry, off) { const S = Snd; if (!Cfg.snd || !S.ac || S.ac.state === 'suspended') return; S.count[key] = (S.count[key] || 0) + 1; const s = S.ac.createBufferSource(); s.buffer = Feel.clip(key, 0); s.connect(S.at(x, z, g, wet, carry)); s.start(S.ac.currentTime, off || 0); return s; } };
{ const F = Feel, mk = F.make, ls = F.list; F.N.marsiren = 1; F.N.marslam = 1; F.list = function () { return [...ls.call(this), ['marsiren', 0], ['marslam', 0]]; };
  F.make = function (key, i) { const S = this.SR; if (key === 'marsiren') { const L = 7.05, o = new Float32Array(S * L | 0), R = seeded(4242), n = o.length; let p1 = 0, p2 = 0, p3 = 0, h1 = 0, h2 = 0, r1 = 0, r2 = 0, r3 = 0; const saw = (p, k) => { let v = 0; for (let h = 1; h <= k; h++) v += Math.sin(p * h) / h; return v; };
      for (let j = 0; j < n; j++) { const t = j / S, u = t / L; let v = 0;
        // three calls of the horn
        const b = t / .62, w = b % 1; if (b < 3) { const e = Math.min(1, w * 14) * Math.min(1, (1 - w) * 5), f = 196 * (1 - .10 * w); h1 += TAU * f / S; h2 += TAU * f * 1.4983 / S; v += (saw(h1, 7) * .5 + saw(h2, 6) * .38) * e * .55; }
        // the scream: high at first, sinking as it comes, louder and louder
        const f = 300 + 1080 * Math.pow(1 - u, 1.25) * (1 + .012 * Math.sin(t * 31)); p1 += TAU * f / S; p2 += TAU * f * 1.008 / S; p3 += TAU * f * .5 / S; const e = Math.pow(u, 1.5) * .95 + Math.min(1, t * .5) * .10; v += (saw(p1, 4) * .34 + saw(p2, 4) * .34 + Math.sin(p3) * .30) * e;
        // air tearing round it
        const k = 1 - Math.exp(-TAU * (260 + 1500 * u * u) / S), q = R() * 2 - 1; r1 += (q - r1) * k; r2 += (r1 - r2) * k; r3 += (r2 - r3) * .012; v += (r2 - r3) * (3.4 * Math.pow(u, 2.2)) * (.8 + .2 * Math.sin(t * 57)); o[j] = Math.tanh(v * 1.15); }
      for (let j = 0; j < S * .05; j++) o[n - 1 - j] *= j / (S * .05); return this.fit(this.dull(o, 4200), .27, .92); }
    if (key === 'marslam') { const L = 3.4, o = new Float32Array(S * L | 0), R = seeded(99), n = o.length; let p = 0, a = 0, b = 0, c = 0, d = 0; for (let j = 0; j < n; j++) { const t = j / S, q = R() * 2 - 1; p += TAU * (30 + 62 * Math.exp(-t * 7)) / S; a += (q - a) * (1 - Math.exp(-TAU * (180 + 1700 * Math.exp(-t * 9)) / S)); b += (a - b) * .5; c += (q - c) * (1 - Math.exp(-TAU * 900 / S)); d += (c - d) * .02; o[j] = Math.tanh(Math.sin(p) * 1.5 * Math.exp(-t * 2.9) * Math.min(1, t * 400) + b * 3.2 * Math.exp(-t * 4.2) + (c - d) * .42 * Math.exp(-t * 1.5) * Math.min(1, t * 6)); }
      for (const [t, f, g] of [[.012, 143, .5], [.016, 227, .34], [.02, 391, .22], [.024, 612, .13]]) this.md(o, t, .9, f, g, f * .985, .002); // the frame rings
      for (let k = 0; k < 9; k++) this.nz(o, R, .35 + R() * 1.4, .12, .03, 500 + R() * 900, .22 * R(), 'bp', .8, .004); for (let j = 0; j < S * .6; j++) o[n - 1 - j] *= j / (S * .6); return this.fit(this.dull(o, 3600), .22, .95); }
    return mk.call(this, key, i); }; }
