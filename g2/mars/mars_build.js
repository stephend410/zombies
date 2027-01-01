// Puts the place together while the game loads: signs, the ground, the landmarks.
const PICS = []; // [name, width, height, paint(g, w, h, fit)]
function buildSigns(mk) {
  const cv = mk(1024, 1024), g = cv.getContext('2d'), U = 1024 / 255, out = {}; g.fillStyle = '#1a1b1e'; g.fillRect(0, 0, 1024, 1024); let X = 1, Y = 1, RH = 0;
  const fit = (t, x, y, s, max, f, w = '800 ') => { g.font = w + s + 'px ' + f; const m = g.measureText(t).width; if (m > max) { s *= max / m; g.font = w + s + 'px ' + f; } g.fillText(t, x, y); };
  const add = (id, w, h, fn) => { if (X + w > 254) { X = 1; Y += RH + 1; RH = 0; } g.save(); g.translate(X * U, Y * U); g.beginPath(); g.rect(0, 0, w * U, h * U); g.clip(); g.textAlign = 'center'; g.textBaseline = 'middle'; fn(w * U, h * U); g.restore(); out[id] = [X / 255, Y / 255, (X + w) / 255, (Y + h) / 255]; X += w + 1; RH = Math.max(RH, h); };
  // white panels with stencilled letters and a stripe, like something that was shipped here
  const plate = (t, sub, c = '#e8b13a') => (w, h) => { g.fillStyle = '#14171b'; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(0, 0, h * .20, h); g.fillStyle = '#e9edf0'; fit(t, w / 2 + h * .10, h * (sub ? .40 : .54), h * (sub ? .56 : .74), w - h * .55, FONT_D); if (sub) fit(sub, w / 2 + h * .10, h * .80, h * .26, w - h * .55, FONT_T, '600 '); for (let i = 0; i < 26; i++) { g.globalAlpha = .10; g.fillStyle = '#6d6e70'; g.fillRect(hash2(i, 1, 9) * w, hash2(i, 2, 9) * h, 2 + hash2(i, 3, 9) * w * .06, 1 + hash2(i, 4, 9) * 3); } g.globalAlpha = 1; };
  const lit = (col, t, sub) => (w, h) => { g.fillStyle = '#050608'; g.fillRect(0, 0, w, h); g.fillStyle = col; fit(t, w / 2, h * (sub ? .40 : .54), h * (sub ? .56 : .72), w * .88, FONT_D); if (sub) { g.fillStyle = '#e9eef2'; fit(sub, w / 2, h * .80, h * .26, w * .86, FONT_T, '600 '); } };
  add('kiln', 66, 16, lit('#7fd6ff', 'WEAPON UPGRADE', 'FROM 5,000 POINTS')); add('crate', 62, 12, lit('#ffb347', 'LUCKY CRATE')); add('capsules', 62, 13, lit('#8fd0ff', 'BOOSTS', 'FIRST ONE EACH ROUND IS FREE')); add('crate2', 46, 10, plate('950 POINTS', 0, '#4fb2ff'));
  AREAS.forEach((n, i) => add('ar' + i, 46, 11, plate(n.toUpperCase(), 0, SITES[i].css)));
  for (const id in SOUPS) add('soup_' + id, 50, 13, lit(SOUPS[id].css, SOUPS[id].name.toUpperCase()));
  for (const id in SOUPS) add('lab_' + id, 14, 14, (w, h) => { g.fillStyle = '#0b0c0f'; g.fillRect(0, 0, w, h); perkIcon(g, id, w / 2, h / 2, w * .36, SOUPS[id].css); });
  for (const id in GUNS) if (GUNS[id].cost) add('wall_' + id, 52, 11, (w, h) => { g.fillStyle = '#14171b'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9edf0'; g.textAlign = 'left'; fit(GUNS[id].name.toUpperCase(), w * .05, h * .55, h * .78, w * .60, FONT_D); g.textAlign = 'right'; g.fillStyle = '#ffb347'; fit(String(GUNS[id].cost), w * .95, h * .55, h * .78, w * .28, FONT_D); });
  add('disc', 20, 20, (w, h) => { g.fillStyle = '#15181c'; g.fillRect(0, 0, w, h); });
  add('flag', 60, 34, (w, h) => { const q = h / 13; for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#d9d8d2' : '#9e1b2b'; g.fillRect(0, i * q, w, q + 1); } g.fillStyle = '#1f2c55'; g.fillRect(0, 0, w * .4, q * 7); g.fillStyle = '#e6e6e0'; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { const X = w * .4 * ((c * 2 + (r % 2 ? 2 : 1)) / 12), Y = q * 7 * (r + 1) / 10; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - Math.PI / 2, l = k % 2 ? q * .13 : q * .33; g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); } g.fill(); } });
  for (const [n, w, h, f] of PICS) add(n, w, h, (a, b) => f(g, a, b, fit)); // words that other files bring along
  World.signs = out; World.signY = Y + RH; return cv;
}
// ---- the ground: one skin over the height table, fine near you and coarse further off, then hills nobody walks on
const REG = [.40, .178, .092];
function groundN(x, z, e = .6) { const a = moonH(x + e, z) - moonH(x - e, z), b = moonH(x, z + e) - moonH(x, z - e), l = hypot(a, 2 * e, b); return [-a / l, 2 * e / l, -b / l]; }
function groundPatch(x0, z0, s, n) { const m = new Mesh(), q = s / n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x0 + i * q, z = z0 + j * q; m.v(x, World.H(x, z), z, ...groundN(x, z), REG, MAT.salt); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; m.tri(a, a + n + 1, a + 1); m.tri(a + 1, a + n + 1, a + n + 2); }
  // a short skirt, so no black hairline shows where a fine piece meets a coarse one
  const E = []; for (let i = 0; i < n; i++) E.push([i, i + 1], [n * (n + 1) + i + 1, n * (n + 1) + i], [(i + 1) * (n + 1), i * (n + 1)], [i * (n + 1) + n, (i + 1) * (n + 1) + n]); for (const [a, b] of E) { const A = [0, 1, 2].map(k => m.p[a * 3 + k]), B = [0, 1, 2].map(k => m.p[b * 3 + k]), N = [0, 1, 2].map(k => m.n[a * 3 + k]), v = m.v(...A, ...N, REG, MAT.salt), w = m.v(...B, ...N, REG, MAT.salt), c = m.v(A[0], A[1] - .25, A[2], ...N, REG, MAT.salt), d = m.v(B[0], B[1] - .25, B[2], ...N, REG, MAT.salt); m.tri(v, w, c); m.tri(w, d, c); } return m; }
function buildWorld() {
  const L = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const x = OX + i * 16, z = OZ + j * 16, d = hypot(clamp(0, x, x + 16), clamp(0, z, z + 16)); if (d > 77) continue; const m = groundPatch(x, z, 16, 16); m.vk = 'g' + i + ',' + j; m.low = groundPatch(x, z, 16, 8); m.gr = 1; L.push(m); }
  // the rim and the hills behind it, in twelve slices
  const RR = [74]; while (RR[RR.length - 1] < 186) RR.push(RR[RR.length - 1] + (RR.length < 14 ? 2.6 : 5.2)); const S = 16, W = 12; for (let s = 0; s < S; s++) { const m = new Mesh(), n = RR.length; for (let j = 0; j < n; j++) for (let i = 0; i <= W; i++) { const a = (s + i / W) / S * TAU, x = Math.sin(a) * RR[j], z = Math.cos(a) * RR[j]; m.v(x, moonH(x, z) - (j ? 0 : .3), z, ...groundN(x, z, 1.4), REG, MAT.salt); } for (let j = 0; j < n - 1; j++) for (let i = 0; i < W; i++) { const a = j * (W + 1) + i; m.tri(a, a + W + 1, a + 1); m.tri(a + 1, a + W + 1, a + W + 2); } m.vk = 'h' + s; L.push(m); }
  if (typeof buildSites === 'function') L.push(...buildSites()); return L;
}
function buildLightMap() { const w = GX, h = GZ, d = new Uint8Array(w * h * 4); for (let i = 3; i < d.length; i += 4) d[i] = 255; return { w, h, d, rect: [OX, OZ, 1 / GX, 1 / GZ] }; }
