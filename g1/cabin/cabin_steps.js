// Boots in deep snow, and what a new round sounds like up here. Loads after feel.js, slidesnd.js and cabin_sound.js.
// ---- snow under a boot: it packs down slowly, with a muffled weight under it and a dry creak as it gives. No knock, no gravel ----
if (!FLOORS.includes('snow')) FLOORS.push('snow');
{ const F = Feel, hit0 = F.hit, make0 = F.make, L0 = F.list, WANT = { soft: .040, walk: .072, run: .092, land: .135, drop: .22 }, N = { soft: 5, walk: 9, run: 9, land: 4, drop: 2, slide: 2 };
  const round = (o, S, f) => { let x = 0, y = 0; const k = 1 - Math.exp(-TAU * f / S); for (let i = 0; i < o.length; i++) { x += (o[i] - x) * k; y += (x - y) * k; o[i] = y; } return o; }; // the top taken off, twice, so it never hisses
  // cold snow squeaks: a run of tiny slips that slow down as the weight settles
  const creak = (o, F, R, t, len, g) => { let q = t, f = 210 + R() * 70; const e = t + len; while (q < e) { const u = (q - t) / len, a = g * Math.sin(Math.PI * Math.min(1, u * 1.15 + .08)) * (.55 + R() * .7); F.md(o, q, .0036, 640 + R() * 420, a, 430, .0008); q += 1 / (f * (1 - .45 * u)) * (.8 + R() * .4); } };
  F.hit = function (o, R, fl, t, w, b) { if (fl !== 'snow') return hit0.call(this, o, R, fl, t, w, b); const v = () => .88 + R() * .24;
    this.md(o, t, .050, 92 * v(), .42 * w, 54, .012); this.nz(o, R, t, .22, .048, 190 * v(), 1.5 * w, 'bp', .7, .014); // the weight going in
    this.nz(o, R, t + .006, .19, .044, 760 * v(), 1.05 * b, 'bp', .5, .024, 420); // the snow packing under it
    this.gr(o, R, t + .004, .13, 1500, 620, 2500, .40 * b, u => Math.min(1, u * 4) * Math.pow(1 - u, 1.4), .0026); creak(o, this, R, t + .018, .075 + R() * .035, .26 * b); };
  F.make = function (key, i) { const [m, fl] = key.split('_'); if (fl !== 'snow' || m === 'slide') return make0.call(this, key, i); const R = seeded((i + 1) * 6151 + m.length * 389), S = this.SR;
    const big = m === 'drop', o = new Float32Array(S * (big ? .72 : m === 'land' ? .56 : .44) | 0);
    if (m === 'soft') { this.hit(o, R, fl, .012, .36, .40); this.hit(o, R, fl, .12 + R() * .03, .26, .30); }
    else if (m === 'walk' || m === 'run') { const run = m === 'run', g = run ? .066 + R() * .018 : .118 + R() * .028, h = .85 + R() * .3; this.hit(o, R, fl, .003, h * (run ? 1.1 : .9), run ? .85 : .75); this.hit(o, R, fl, .003 + g, h * (run ? .55 : .40), run ? .72 : .62); }
    else { this.hit(o, R, fl, .003, big ? 1.8 : 1.3, .9); this.hit(o, R, fl, .026 + R() * .02, big ? 1.4 : 1, .8); this.nz(o, R, .02, big ? .5 : .32, .10, 420, .55, 'bp', .5, .04, 250); if (big) this.hit(o, R, fl, .17, .6, .5); }
    return this.fit(round(o, S, 3600), WANT[m]); };
  F.list = function () { const L = L0.call(this).filter(([k]) => !/_snow$/.test(k)); for (const m in N) for (let i = 0; i < N[m]; i++) L.push([m + '_snow', i]); return L; };
  // every bit of ground outside that used to sound like dirt is snow
  const f0 = floorOf, O = new Set([AR.yard, AR.roof, AR.woods, AR.side, AR.drive]); floorOf = function (x, z, y) { const f = f0(x, z, y); return f === 'dirt' && (O.has(World.areaAt(x, z, y || 0)) || cabFloor(x, z, y === undefined ? World.H(x, z) : y) === 'dirt') ? 'snow' : f; }; }
// ---- a new round: a gust comes down off the mountain and goes, with sleigh bells somewhere far behind it. No banging: he asked for that ----
FX.round = (s, t, at) => { const o = at(.46, .30, .6), a = s.ac, L = 4.2, air = (f, hi, q, g) => { const n = a.createBufferSource(), F = a.createBiquadFilter(), G = a.createGain(); n.buffer = s.n; n.loop = true; F.type = 'bandpass'; F.Q.value = q; F.frequency.setValueAtTime(f, t); F.frequency.linearRampToValueAtTime(hi, t + 1.5); F.frequency.linearRampToValueAtTime(f * .9, t + L); G.gain.setValueAtTime(.0001, t); G.gain.linearRampToValueAtTime(g * .6, t + .8); G.gain.linearRampToValueAtTime(g, t + 1.6); G.gain.linearRampToValueAtTime(.0001, t + L); n.connect(F); F.connect(G); G.connect(o); n.start(t, Math.random()); n.stop(t + L + .1); };
  air(210, 430, .8, 1); air(520, 940, 3.2, .34); const b = at(.16, .6, .5); for (let i = 0; i < 8; i++) { const q = t + .7 + i * .29 + (i & 1) * .02, g = .55 * Math.sin(Math.PI * (i + .8) / 9); for (const [f, k, l] of [[2637, 1, .34], [3520, .55, .26], [5274, .22, .16]]) s.tone(b, q, l, f * (1 + (i % 3) * .004), g * k, 'sine', f, .003); } };
