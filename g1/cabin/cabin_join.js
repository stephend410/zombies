// The last file of Silent Night: what ties its parts together. The round number made of candy canes, the snow outside, how hard this map is, the sled beside a teammate's name.

// ================================ the round: a number bent out of candy canes ================================
// each digit is a bent stick in a box .60 wide and 1 high, y down; a list of sticks, each a list of points
{
  const arc = (cx, cy, rx, ry, a, b, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; }), P = Math.PI, line = (...L) => { const o = []; for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < 8; k++) o.push([lerp(L[i][0], L[i + 1][0], k / 8), lerp(L[i][1], L[i + 1][1], k / 8)]); o.push(L[L.length - 1]); return o; };
  const six = [...arc(.40, .60, .40, .60, -P * .36, -P * .86, 14).map(([x, y]) => [x, y]), ...arc(.30, .71, .30, .29, P * 1.10, -P * .84, 26)];
  const D = { 0: [arc(.30, .5, .30, .5, -P / 2, P * 1.5, 40)], 1: [[...arc(.19, .19, .19, .19, P * 1.05, P * 2, 14), ...line([.38, .24], [.38, 1])]], 2: [[...arc(.30, .29, .30, .29, P * 1.02, P * 2.12, 20), ...line([.52, .50], [.02, 1], [.60, 1])]],
    3: [[...arc(.28, .25, .27, .25, P * 1.12, P * 2.45, 20), ...arc(.27, .73, .32, .27, -P * .42, P * .90, 24)]], 4: [line([.40, 0], [0, .68], [.62, .68]), line([.44, .40], [.44, 1])], 5: [[...line([.55, 0], [.10, 0], [.06, .42]), ...arc(.27, .68, .33, .32, -P * .72, P * .84, 26)]],
    6: [six], 7: [line([.01, 0], [.60, 0], [.22, 1])], 8: [arc(.30, .24, .24, .24, P / 2, P * 2.5, 30), arc(.30, .74, .30, .26, -P / 2, P * 1.5, 34)], 9: [six.map(([x, y]) => [.60 - x, 1 - y])] };
  const W = { 1: .40 }, SW = .185, GAP = .235; // SW: how thick the sticks are
  Object.assign(HU, {
    CANE: D,
    caneW(n) { let w = 0; for (const c of String(n)) w += (W[c] || .60) + GAP; return w - GAP + SW; }, // in heights of a digit, the sticks' own thickness counted
    // one digit; H is its height on the page, x and y its top left corner
    caneDigit(g, c, x, y, H, off = 0) {
      const L = D[c]; if (!L) return; const sw = SW * H, path = l => { g.beginPath(); l.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * H, y + b * H)); }; g.save(); g.lineCap = g.lineJoin = 'round';
      for (const [w, col, dy] of [[1.95, 'rgba(6,8,14,.16)', .03], [1.62, 'rgba(6,8,14,.30)', .02], [1.34, '#1c0d12', 0]]) for (const l of L) { path(l); g.lineWidth = sw * w; g.strokeStyle = col; g.translate(0, dy * H); g.stroke(); g.translate(0, -dy * H); }
      for (const l of L) { path(l); g.lineWidth = sw; g.strokeStyle = '#f7f1e8'; g.stroke();
        // the red bands: slices of the stick, cut on the slant, so that they wind round it. Each keeps to the stick's own edges
        const S = []; let s = 0; l.forEach((p, i) => { if (i) s += hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]); S.push(s); }); const at = d => { d = clamp(d, 0, s); let i = 1; while (i < S.length - 1 && S[i] < d) i++; const a = l[i - 1], b = l[i], q = S[i] - S[i - 1] || 1e-6, t = (d - S[i - 1]) / q, k = hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), -(b[1] - a[1]) / k, (b[0] - a[0]) / k]; };
        const step = .205, n = Math.max(2, Math.round((s + SW) / step)), st = (s + SW) / n, hw = SW * .5; g.save(); g.beginPath(); for (let i = -1; i <= n; i++) { const d0 = -SW / 2 + (i + .12 + off) * st, wd = st * .50, sl = SW * .62; const A = [], B = []; for (let k = 0; k <= 6; k++) { const v = k / 6 * 2 - 1, r = Math.sqrt(1 - v * v * .0), e = d0 + v * sl / 2, P1 = (d) => { const q = at(d), o = d < 0 ? d : d > s ? d - s : 0; /* past the ends the stick is a half ball */ const lim = o ? Math.sqrt(Math.max(0, hw * hw - o * o)) / hw : 1; const vv = clamp(v, -lim, lim); return [q[0] + q[2] * vv * hw + (o ? q[3] * clamp(o, -hw, hw) : 0), q[1] + q[3] * vv * hw - (o ? q[2] * clamp(o, -hw, hw) : 0)]; }; void r; if (e + wd < -hw || e > s + hw) continue; A.push(P1(Math.max(e, -hw))); B.push(P1(Math.min(e + wd, s + hw))); } if (A.length > 1) { [...A, ...B.reverse()].forEach(([a, b], k) => g[k ? 'lineTo' : 'moveTo'](x + a * H, y + b * H)); g.closePath(); } }
        g.fillStyle = '#c9141f'; g.fill(); g.restore();
        // round: shade along the lower right, a wet shine along the upper left
        for (const [o, w, col] of [[.27, .34, 'rgba(70,0,14,.26)'], [-.22, .16, 'rgba(255,255,255,.62)']]) { path(l); g.translate(o * sw * .8, o * sw); g.lineWidth = sw * w; g.strokeStyle = col; g.stroke(); g.translate(-o * sw * .8, -o * sw); } }
      // a little snow on whatever faces the sky at the very top
      const T = L[0].concat(L[1] || []).filter(p => p[1] < .075).sort((a, b) => a[0] - b[0]); if (T.length > 1) { const a = T[0][0] - .03, b = T[T.length - 1][0] + .03, n = Math.max(3, Math.round((b - a) / .07)), top = u => { let m = 1; for (const p of T) m = Math.min(m, p[1] + Math.abs(p[0] - u) * .9); return m - SW * .5; }; for (const [col, dy, k] of [['#8fa9c4', .020, 1.05], ['#f4f8fc', 0, 1]]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= n; i++) { const u = lerp(a, b, i / n), r = (.036 + .022 * hash2(i, +c, 5)) * (i === 0 || i === n ? .72 : 1) * k; g.moveTo(x + u * H + r * H, y + (top(u) + dy) * H); g.ellipse(x + u * H, y + (top(u) + dy + .012) * H, r * H * 1.25, r * H, 0, 0, TAU); } g.fill(); } }
      g.restore(); },
    // the whole number, its left edge at x, its top at y. t: seconds since it changed (or 9), old: what stood there before
    cane(g, v, x, y, H, t = 9, old) {
      const draw = (v, f) => { let X = x + SW / 2 * H; [...String(v)].forEach((c, i) => { const w = (W[c] || .60) * H; f(c, i, X, w); X += w + GAP * H; }); };
      if (t < .34 && old !== undefined) { const k = t / .34; draw(old, (c, i, X, w) => { g.save(); g.globalAlpha = 1 - k * k; g.translate(X + w / 2, y + H / 2 + k * k * H * .55); g.rotate((i % 2 ? .5 : -.5) * k); this.caneDigit(g, c, -w / 2, -H / 2, H); g.restore(); }); return; }
      draw(v, (c, i, X, w) => { const u = t - .34 - i * .09; if (t < 3 && u < 0) return; if (t >= 1.9) { this.caneDigit(g, c, X, y, H); return; } const a = clamp(u / .22, 0, 1), dr = (1 - a) * (1 - a) * -.75 * H, sq = u > .22 ? Math.exp(-(u - .22) * 6) * Math.sin((u - .22) * 26) : 0; g.save(); g.globalAlpha = Math.min(1, a * 1.6); g.translate(X + w / 2, y + H + dr); g.rotate(sq * .13 * (i % 2 ? -1 : 1)); g.scale(1 + sq * .10, 1 - sq * .10); this.caneDigit(g, c, -w / 2, -H, H); g.restore(); });
      // the snow it shook off, and a few sparks of light on the glaze
      if (t < 1.9 && t > .5) { const w = this.caneW(v) * H, r = this.rn(17), s = t - .5; for (let i = 0; i < 16; i++) { const a = r() * w, vy = .2 + r() * .5, px = x + a + Math.sin(s * 5 + i) * H * .03, py = y + (-.05 + vy * s + s * s * .22) * H, q = (.010 + r() * .018) * H; if (py > y + H * 1.12) continue; g.globalAlpha = clamp((1.4 - s) * 2, 0, 1) * .95; g.fillStyle = '#f4f8fc'; g.beginPath(); g.arc(px, py, q, 0, TAU); g.fill(); } for (let i = 0; i < 4; i++) { const u = (s - i * .17) / .45, px = x + w * (.14 + .72 * r()), py = y + H * (.1 + .75 * r()); if (u < 0 || u > 1) continue; const q = Math.sin(u * Math.PI) * H * .15; g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 8; k++) { const A = k / 8 * TAU, d = k % 2 ? q * .16 : q; g[k ? 'lineTo' : 'moveTo'](px + Math.sin(A) * d, py - Math.cos(A) * d); } g.fill(); } g.globalAlpha = 1; } },
    // bottom left of the HUD. Gives back how much room it takes, so that what stands beside it moves over
    caneAt(n, k, th) { return Math.max(th * .92, this.caneW(n) * th * .80); },
    caneHud(x, y, w, k, th, n, R) { const H = th * .80, st = R.t < 1.95 ? Math.floor(R.t * 30) : 99, m = 26 * k, W0 = Math.max(this.caneW(n), this.caneW(R.o)) * H; this.put('round', x - m, y - m, W0 + m * 2, th + m * 2, n + '|' + st, g => { if (!n) { if (R.t > .34 || !(R.o > 0)) return; } this.cane(g, n || '', m, m + th * .13, H, st === 99 ? 9 : st / 30, R.o > 0 ? R.o : undefined); }); },
  });
}

// ================================ light snow outside, all night ================================
// The renderer lets something fall as soon as it is a little wet; the puddles only begin well above that. Rain.build leaves out every square with a roof over it
{ const t0 = Rain.tick; Rain.tick = function (dt) { t0.call(this, dt); if (View.R) View.R.wet = .021; }; }
// flakes a little brighter than the night behind them, and two falls at once: near and far never thin out. Not on the fast picture
{ const b0 = Rain.build, d0 = Rain.draw; Rain.build = function (R) { const own = Object.prototype.hasOwnProperty.call(R, 'prog') ? R.prog : null, p = R.prog; R.prog = (v, f, ...a) => p.call(R, v.replace('vec3 l=vec3(.17,.20,.26)', 'vec3 l=vec3(.34,.38,.46)').replace('mix(.008,.020,s.x*s.x)', 'mix(.010,.026,s.x*s.x)'), f, ...a); try { return b0.call(this, R); } finally { if (own) R.prog = own; else delete R.prog; } };
  Rain.draw = function (...a) { d0.apply(this, a); if (Cfg.quality === 'Smooth' || Cfg.rain === false || !this.p) return; const T = this.T; this.T = T + 733.7; try { d0.apply(this, a); } finally { this.T = T; } }; }

// ================================ how hard this map is ================================
// Rounds 1 to 7 are the shared game's. From 8 a few more come, a little closer together and more of them run; from 14 that is plain to feel. Doors and health stay as they are
const CABD = { more: (r, n) => r < 8 ? 1 : 1 + (.025 * (Math.min(r, 14) - 7) + .03 * clamp(r - 13, 0, 7)) * (n < 2 ? 1 : .5), gap: r => r < 8 ? 1 : 1 - .018 * (Math.min(r, 14) - 7) - .028 * clamp(r - 13, 0, 7), run: r => r < 8 ? 0 : .02 * (Math.min(r, 14) - 7) + .04 * clamp(r - 13, 0, 6), cap: (r, n) => r < 14 ? 0 : Math.min(n < 2 ? 4 : 2, r - 13) };
{ const c0 = G.countFor, g0 = G.gapFor, m0 = G.capFor, a0 = G.gaitFor; Object.assign(G, {
  countFor(r, n) { return Math.round(c0.call(this, r, n) * CABD.more(r, n)); }, gapFor(r) { return g0.call(this, r) * CABD.gap(r); }, capFor(n, r = this.round) { return m0.call(this, n, r) + CABD.cap(r, n); },
  gaitFor(r) { const g = a0.call(this, r); return g < 2 && Math.random() < CABD.run(r) ? g + 1 : g; },
}); }

// ================================ a teammate's shield is a sled ================================
// the same picture as on the shield button, filling up from the bottom with what is left of it
if (typeof SHM !== 'undefined') SHM.pic = function (g, x, y, r, v, up) { const c = v < 0 ? '#ff5a45' : v < .34 ? '#ff7a5c' : v < .67 ? '#f0b73c' : '#9fd0ee', pic = (q, col, k) => HU.ico(q, 'shield', x, y, r * k, col); g.save(); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.save(); g.translate(a * r * .16, b * r * .16); pic(g, 'rgba(6,9,12,.85)', 1.04); g.restore(); } pic(g, v < 0 ? c : up ? 'rgba(255,255,255,.75)' : 'rgba(200,210,220,.38)', 1); if (v > 0) { g.save(); g.beginPath(); const h = r * 2.3 * clamp(v, .12, 1); g.rect(x - r * 2, y + r * 1.15 - h, r * 4, h + r); g.clip(); pic(g, c, 1); g.restore(); } if (v < 0) { g.beginPath(); g.moveTo(x - r * .75, y - r * .95); g.lineTo(x + r * .75, y + r * .95); g.lineCap = 'round'; g.strokeStyle = '#1a0a08'; g.lineWidth = r * .46; g.stroke(); g.strokeStyle = c; g.lineWidth = r * .24; g.stroke(); } g.restore(); };

// ================================ teammates further off are drawn with their lighter body (7 thousand triangles, not 45) ================================
{ const p0 = View.person; View.person = function (id, x, y, z, yaw, o = {}) { const c = this.crew[id]; if (!c || !c.lod || o.menu || G.mode === 'menu' || !this.cam) return p0.call(this, id, x, y, z, yaw, o); const e = this.cam.eye, d = hypot(x - e[0], z - e[2]) * (this.cam.fov || 1.1) / 1.1; c.fr = d > (c.fr ? 4.0 : 4.5) ? 1 : 0; if (!c.fr) return p0.call(this, id, x, y, z, yaw, o); this.crew[id] = c.lod; try { return p0.call(this, id, x, y, z, yaw, o); } finally { this.crew[id] = c; } }; }

// ================================ places that move over for the furniture ================================
// The rooms are furnished by others. A shovel that would stand behind a crate slides along its wall to the next clear spot; a hole an elf comes out of lands on the nearest floor from where there is a way on
{ const far = (L, x, z, d) => L.every(q => hypot(q[0] - x, q[1] - z) > d); let map = null;
  const way = () => { if (map) return map; const sv = World.doorOpen, f = new Uint16Array(World.N * 2); World.doorOpen = DOORS.map(() => 1); try { World.renav(); World.flow(0, 40, f, World.H(0, 40, 0)); } finally { World.doorOpen = sv; World.renav(); } return map = f; };
  const good = (x, z, y, r) => { const k = World.node(x, z, y); return k >= 0 && Math.abs(World.H(x, z, y) - y) < .3 && World.free(x, z, y, r) && World.nav[k] > 0 && way()[k] < 60000; };
  const sp = () => SPOTS.map(s => [s.x, s.z]), dr = () => DOORS.map(d => [(d.r[0] + d.r[2]) / 2, (d.r[1] + d.r[3]) / 2]), wn = () => World.wins.map(w => [w.x, w.z]);
  const shovels = () => { const S = sp(), D = dr(), W = wn(); for (const q of DG.SHV) { const y = World.H(q[0], q[1], 0), O = DG.SHV.filter(o => o !== q), lean = q[3], fine = (x, z, dx, dz) => good(x + dx * .55, z + dz * .55, y, .36) && (!lean || World.free(x + dx * .3, z + dz * .3, y, .26)), clear = (x, z) => far(S, x, z, 1.7) && far(D, x, z, 1.6) && far(W, x, z, 1.4) && far(O, x, z, 1.5), n0 = lean ? [Math.sin(q[2]), Math.cos(q[2])] : [0, 0]; if (fine(q[0], q[1], ...n0)) continue;
    const A = World.area[World.ci(q[0] + n0[0] * .5, q[1] + n0[1] * .5)], L = []; for (let c = -9; c < 10; c++) for (let b = -9; b < 10; b++) { const X = Math.floor(q[0]) + b + .5, Z = Math.floor(q[1]) + c + .5; if (World.area[World.ci(X, Z)] !== A) continue; if (!lean) { L.push([X, Z, q[2], 0, 0]); continue; } for (const [u, v] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (World.area[World.ci(X - u, Z - v)] !== A) for (const o of [0, .25, -.25]) L.push([X - u * .11 + v * o, Z - v * .11 + u * o, Math.atan2(u, v), u, v]); } // against a wall of the same room
    L.sort((a, b) => hypot(a[0] - q[0], a[1] - q[1]) - hypot(b[0] - q[0], b[1] - q[1])); const h = L.find(l => fine(l[0], l[1], l[3], l[4]) && clear(l[0], l[1])); if (h) { q[0] = h[0]; q[1] = h[1]; q[2] = h[2]; DG.C = null; } } };
  let done = 0; const s0 = G.start; G.start = function (...a) { if (!done) { done = 1; way(); shovels(); Elves.ways(); } return s0.apply(this, a); };
  const w0 = Elves.ways; Elves.ways = function () { if (this.W) return this.W; const L = w0.call(this).filter(e => { const b = e.b; if (good(b[0], b[2], b[1], .28)) return true; for (let r = .3; r < 2.6; r += .3) for (let k = 0; k < 12; k++) { const x = b[0] + Math.cos(k / 12 * TAU) * r, z = b[2] + Math.sin(k / 12 * TAU) * r; if (good(x, z, b[1], .30) && World.clearLine(b[0], b[2], x, z, b[1], b[1])) { if (e.k === 'snow') { e.a[0] = x; e.a[2] = z; } b[0] = x; b[2] = z; return true; } } return false; }); return this.W = L; };
}

// ================================ no sound yet is no reason to stop ================================
// rooms creak and tap from the first picture on, also with the sound off or before the first touch has woken it
if (typeof Amb !== 'undefined') { const b0 = Amb.buf; Amb.buf = function (a, k) { return a ? b0.call(this, a, k) : null; }; }
