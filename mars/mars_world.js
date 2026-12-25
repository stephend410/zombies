// Mars: a flat round plain on Mars, 150 metres across, and nothing in the way. This file is the plan of the place: the ground, the five landmarks, the machines, and how people, bullets and the dead move over it.
const GX = 160, GZ = 160, OX = -80, OZ = -80, LO = 0, HI = 99, HQF = 99, STZ = 0, YARD = 'The Landing'; // HI: nothing here has an upstairs
const LR = 74; // how far out you can walk
const AREAS = ['The Landing', 'The Rover', 'The Dish', 'The Flag', 'The Crater'];
// where each landmark stands, the colour of its light, and that colour for the screen
const SITES = [{ x: 0, z: 0, c: [.95, .95, .88], css: '#f4f1e4' }, { x: 47, z: -25, c: [1, .22, .14], css: '#ff5a43' }, { x: -39, z: -42, c: [.18, .62, 1], css: '#4fb2ff' }, { x: -45, z: 31, c: [.22, 1, .42], css: '#4fe07c' }, { x: 36, z: 41, c: [.80, .34, 1], css: '#c77dff' }];
// b: the same colour, purer, for the light standing in the sky
const SITEB = [[.80, .85, .95], [1, .04, .06], [.02, .30, 1], [.05, 1, .20], [.75, .05, 1]]; SITES.forEach((s, i) => { s.b = SITEB[i]; });
const AREAC = SITES.map(s => ({ c: s.c, css: s.css }));
const DOORS = [], RECTS = [], FACE = { s: Math.PI, n: 0, e: -Math.PI / 2, w: Math.PI / 2 }; // f: the way a thing looks
const N8 = [1, 0, -1, 0, 0, 1, 0, -1, 1, 1, 1, -1, -1, 1, -1, -1];
const WINW = .95, WINB = .72, WINT = 2.30, BOARDS = 5;
// the box can be in five places, one near each landmark. Guns hang on stands, one at each. The upgrade machine is by the lander
const SPOTS = [
  { k: 'crate', x: 41, z: -31, f: 's' }, { k: 'crate', x: -33, z: -35, f: 's' }, { k: 'crate', x: -38, z: 37, f: 'e' }, { k: 'crate', x: 22, z: 33, f: 'w' }, { k: 'crate', x: -12, z: 7, f: 'e' },
  { k: 'kiln', x: 11, z: -6, f: 's' },
  { k: 'wall', id: 'longshore', x: -7, z: -5, f: 's' }, { k: 'wall', id: 'backhand', x: 52, z: -20, f: 'w' }, { k: 'wall', id: 'wasp', x: -45, z: -38, f: 'e' }, { k: 'wall', id: 'needle', x: -50, z: 25, f: 'e' }, { k: 'wall', id: 'switchback', x: 47, z: 27, f: 'w' },
  ...[0, 1, 2].map(n => ({ k: 'altar', n, x: 0, z: -400, f: 's' })), // the shared code counts three fires: they burn from the start, far out of sight
];
// what stands on the plain. b: a box, c: a round thing
const OBST = [
  { n: 'lander', t: 'c', x: 0, z: 0, r: 2.15, h: 6 }, { n: 'rover', t: 'b', x: 47, z: -25, hx: 1.1, hz: 1.8, yaw: .5, h: 1.2 }, { n: 'dish', t: 'c', x: -39, z: -42, r: 1.05, h: 6 }, { n: 'pole', t: 'c', x: -45, z: 31, r: .14, h: 5 },
  { n: 'kiln', t: 'b', x: 11, z: -6.3, hx: 1.35, hz: .75, yaw: 0, h: 2.6 },
  ...SPOTS.filter(s => s.k === 'wall').map(s => ({ n: 'stand', t: 'b', x: s.x + Math.sin(FACE[s.f]) * .12, z: s.z + Math.cos(FACE[s.f]) * .12, hx: .72, hz: .12, yaw: FACE[s.f], h: 1.95 })),
  ...SITES.slice(0).map((s, i) => { const o = [[4.6, -4.2], [3.4, 3.2], [3.2, -2.6], [-2.8, -2.4], [0, 0]][i]; s.lx = s.x + o[0]; s.lz = s.z + o[1]; return { n: 'mast', t: 'c', x: s.lx, z: s.lz, r: .17, h: 9 }; }),
];
// ---- the ground ----
const PITS = (() => { const R = seeded(1969), L = [[36, 41, 14.5, 2.3]], far = (x, z, d) => [...SITES, ...SPOTS].every((s, i) => i === 4 ? hypot(s.x - x, s.z - z) > 17 + d : hypot(s.x - x, s.z - z) > d + 3.4) && L.every(q => hypot(q[0] - x, q[1] - z) > q[2] * 1.15 + d); for (let i = 0; i < 900 && L.length < 34; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 88, d = 1.3 + Math.pow(R(), 3.2) * 6.4, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!far(x, z, d) || hypot(x, z - 9) < 7 + d) continue; L.push([x, z, d, d * (.10 + R() * .06)]); } return L; })();
const pitH = (q, x, z) => { const u = hypot(x - q[0], z - q[1]) / q[2]; if (u > 2) return 0; const rim = q[3] * .30; return u < 1 ? lerp(-q[3], rim, u * u * (1.55 - .55 * u * u)) : rim * Math.pow(1 - (u - 1), 3) * (u < 2 ? 1 : 0); };
const mesa = m => { const u = smooth(.40, .66, m) * 3, f = Math.floor(u); return (f + smooth(.12, .62, u - f)) / 3; };
function moonH(x, z) { // the real shape, worked out once into a table and once more for the far hills
  const r = hypot(x, z); let h = (noise3(x * .045 + 9, z * .045 + 3, 1.5) - .5) * 1.1 + (noise3(x * .13 + 31, z * .13 + 7, 4.5) - .5) * .34;
  if (r < 96) for (const q of PITS) if (Math.abs(x - q[0]) < q[2] * 2 && Math.abs(z - q[1]) < q[2] * 2) h += pitH(q, x, z);
  for (const s of SITES) { const d = hypot(x - s.x, z - s.z); if (s !== SITES[4] && d < 11) h *= smooth(3, 11, d); }
  if (r > 71) { const a = Math.atan2(x, z), e = r - 71, n = noise3(Math.sin(a) * 3.1 + 5, Math.cos(a) * 3.1 + 5, 2.2), m = noise3(x * .022 + 40, z * .022 + 11, 8.1), k = noise3(x * .06 + 4, z * .06 + 60, 3.3); // the rim you can't climb, then flat-topped hills with steps in their sides
    h += (1.6 + 3.2 * n) * smooth(0, 19, e) * (1 - .55 * smooth(20, 42, e)) + smooth(30, 80, e) * (1.5 + 2.5 * k + mesa(m) * (15 + 6 * n)); }
  return h; }
const World = {
  N: GX * GZ, area: new Int8Array(GX * GZ).fill(-1), roof: new Uint8Array(GX * GZ), cl: new Float32Array(GX * GZ).fill(99), block: new Uint8Array(GX * GZ), obs: new Uint8Array(GX * GZ), uobs: new Uint8Array(GX * GZ), deck: new Uint8Array(GX * GZ), dh: new Float32Array(GX * GZ), kind: new Uint8Array(GX * GZ), top: new Float32Array(GX * GZ).fill(-9), gh: new Float32Array(GX * GZ), nav: new Uint8Array(GX * GZ),
  solids: OBST, ups: [], rails: [], doorOpen: [], open: new Set([0, 1, 2, 3, 4]), lights: [], lamps: [], fireB: [], pumps: [], poles: [], bulbs: [], signs: {}, spawns: [], wins: [], locks: [], jd: 0,
  ci(x, z) { const i = Math.floor(x - OX), j = Math.floor(z - OZ); return i < 0 || j < 0 || i >= GX || j >= GZ ? -1 : j * GX + i; },
  // heights live in a table, a value every half metre
  HN: 321, HT: null, H(x, z) { const T = this.HT, n = this.HN; let u = (x - OX) * 2, v = (z - OZ) * 2; u = u < 0 ? 0 : u > n - 1.001 ? n - 1.001 : u; v = v < 0 ? 0 : v > n - 1.001 ? n - 1.001 : v; const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * n + i; return (T[k] * (1 - a) + T[k + 1] * a) * (1 - b) + (T[k + n] * (1 - a) + T[k + n + 1] * a) * b; },
  H0(x, z) { return this.H(x, z); }, steps() { return false; }, ceil() { return 99; }, node(x, z) { return this.ci(x, z); }, nh(n) { return this.gh[n]; }, inWin() { return false; }, hqY() { return HI; },
  areaOf(x, z) { let b = 0, m = 1e9; for (let i = 0; i < 5; i++) { const d = hypot(SITES[i].x - x, SITES[i].z - z); if (d < m) { m = d; b = i; } } return b; },
  placeAt(x, z) { return AREAS[this.areaOf(x, z)]; },
  oD(o, x, z) { let dx = x - o.x, dz = z - o.z; if (o.t === 'c') { const l = hypot(dx, dz) || 1e-4; return [l - o.r, dx / l, dz / l]; } const c = Math.cos(o.yaw), s = Math.sin(o.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c; let nx, nz, d; const ax = Math.abs(lx) - o.hx, az = Math.abs(lz) - o.hz; if (ax > 0 || az > 0) { nx = Math.max(ax, 0) * Math.sign(lx); nz = Math.max(az, 0) * Math.sign(lz); d = hypot(nx, nz); nx /= d; nz /= d; } else if (ax > az) { d = ax; nx = Math.sign(lx) || 1; nz = 0; } else { d = az; nx = 0; nz = Math.sign(lz) || 1; } return [d, nx * c + nz * s, -nx * s + nz * c]; },
  solidCell(k) { return k < 0 || this.area[k] < 0; }, walk(x, z) { const k = this.ci(x, z); return k >= 0 && this.nav[k] > 0; },
  // slide a circle out of the few things that stand here, and keep it inside the ring
  push(p, r, y, rail) {
    const hy = y !== undefined; for (let it = 0; it < 2; it++) for (const o of this.solids) { const dx = p.x - o.x, dz = p.z - o.z; if (dx > 4 || dx < -4 || dz > 4 || dz < -4) continue; if (hy) { const b = this.H(o.x, o.z); if (y > b + o.h - (o.h <= 1.6 ? rail ? .52 : .30 : .05) || y + 1.7 < b) continue; if (rail && this.kick(o)) continue; } const q = this.oD(o, p.x, p.z); if (q[0] < r) { p.x += q[1] * (r - q[0]); p.z += q[2] * (r - q[0]); } }
    const l = hypot(p.x, p.z), m = LR - r; if (l > m) { p.x *= m / l; p.z *= m / l; } },
  tops(x, z, y, r) { let b = -99; for (const o of this.solids) { if (o.h > 1.6 || Math.abs(x - o.x) > 4 || Math.abs(z - o.z) > 4) continue; const t = this.H(o.x, o.z) + o.h; if (t > y + .53 || t < y - 2.5 || t > y + .02 && this.kick(o) || t <= b) continue; if (this.oD(o, x, z)[0] < r) b = t; } return b; },
  free(x, z, y, r = .36) { if (hypot(x, z) > LR - r) return false; for (const o of this.solids) { if (Math.abs(x - o.x) > 4 || Math.abs(z - o.z) > 4) continue; const b = this.H(o.x, o.z); if (y > b + o.h - .05 || y + 1.7 < b) continue; if (this.oD(o, x, z)[0] < r) return false; } return true; },
  mapReach() { }, reach(x, z) { return hypot(x, z) < LR; },
  // how far a bullet flies before it meets something: the few solids by plain geometry, the ground in half-metre steps
  hitO(o, x, z, dx, dz) { // where a flat line enters a solid's outline, or null
    let ox = x - o.x, oz = z - o.z; if (o.t === 'c') { const a = dx * dx + dz * dz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - o.r * o.r, D = b * b - a * c; if (a < 1e-9 || D < 0) return null; const q = Math.sqrt(D); return [(-b - q) / a, (-b + q) / a]; }
    const c = Math.cos(o.yaw), s = Math.sin(o.yaw), px = ox * c - oz * s, pz = ox * s + oz * c, vx = dx * c - dz * s, vz = dx * s + dz * c; let t0 = -1e9, t1 = 1e9; for (const [p, v, h] of [[px, vx, o.hx], [pz, vz, o.hz]]) { if (Math.abs(v) < 1e-7) { if (Math.abs(p) > h) return null; continue; } const a = (-h - p) / v, b = (h - p) / v; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } return t0 < t1 ? [t0, t1] : null; },
  ray(x, y, z, dx, dy, dz, max = 70) {
    let T = max, hit = 0; for (const o of this.solids) { const q = this.hitO(o, x, z, dx, dz); if (!q || q[1] < 0 || q[0] >= T) continue; const top = this.H(o.x, o.z) + o.h; let t = Math.max(q[0], 0); if (y + dy * t > top) { if (dy >= 0) continue; t = (top - y) / dy; if (t > q[1]) continue; } if (t < T) { T = t; hit = 1; } }
    if (dy < .2) { const st = .5; let p = 0; for (let t = st; t < T + st; t += st) { const X = x + dx * t, Z = z + dz * t, Y = y + dy * t; if (Y > 9 && dy >= 0) break; if (Y < this.H(X, Z)) { let a = p, b = Math.min(t, T); for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (y + dy * m < this.H(x + dx * m, z + dz * m)) b = m; else a = m; } if (b < T - 1e-3) return { t: b, g: true }; break; } p = t; } }
    return hit ? { t: T } : { t: max, air: true }; },
  tall(ax, az, bx, bz, h, pad, stop = 0) { const dx = bx - ax, dz = bz - az, d = hypot(dx, dz) || 1; for (const o of this.solids) { if (o.h < h) continue; if (stop && hypot(o.x - bx, o.z - bz) < Math.max(o.hx || o.r || 0, o.hz || 0) + stop) continue; const q = this.hitO(pad ? o.t === 'c' ? { ...o, r: o.r + pad } : { ...o, hx: o.hx + pad, hz: o.hz + pad } : o, ax, az, dx / d, dz / d); if (q && q[1] > 0 && q[0] < d) return true; } return false; },
  sight(ax, az, bx, bz, y, stop = .6) { return !this.tall(ax, az, bx, bz, 1.85, 0, .7); },
  clearLine(ax, az, bx, bz) { return !this.tall(ax, az, bx, bz, .5, .34); }, clearY(ax, az, bx, bz) { return this.clearLine(ax, az, bx, bz); },
  // ---- the way to somebody. The plain is open, so the way is nearly always the straight one ----
  step(n, f) { const i = n % GX, j = n / GX | 0; let b = -1, bv = f[n]; for (let q = 0; q < 8; q++) { const di = N8[q * 2], dj = N8[q * 2 + 1], a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= GX || c >= GZ) continue; const m = c * GX + a; if (f[m] >= bv || !this.nav[m] || di && dj && (!this.nav[j * GX + a] || !this.nav[c * GX + i])) continue; bv = f[m]; b = m; } return b; },
  flow(x, z, out) {
    out.fill(65535); let s = this.ci(x, z); if (s < 0) return; const V = this.nav; if (!V[s]) { let b = 1e9, bk = s; for (let j = -4; j < 5; j++) for (let i = -4; i < 5; i++) { const k = s + i + j * GX; if (k >= 0 && k < this.N && V[k] && i * i + j * j < b) { b = i * i + j * j; bk = k; } } s = bk; }
    // the edge of the ring is never walkable, so no square here has a neighbour off the table
    const B = this._b ||= Array.from({ length: 32 }, () => []), D = this._d ||= Array.from({ length: 8 }, (_, n) => N8[n * 2] + N8[n * 2 + 1] * GX); for (const b of B) b.length = 0; out[s] = 0; B[0].push(s); let left = 1;
    for (let d = 0; left > 0; d++) { const b = B[d & 31]; for (let q = 0; q < b.length; q++) { const k = b[q]; left--; if (out[k] !== d) continue; for (let n = 0; n < 8; n++) { const m = k + D[n], c = V[m]; if (!c) continue; if (n > 3 && (!V[k + N8[n * 2]] || !V[k + N8[n * 2 + 1] * GX])) continue; const e = d + (n > 3 ? 14 : 10) + (c - 1) * 5; if (e < out[m]) { out[m] = e; B[e & 31].push(m); left++; } } } b.length = 0; } },
  renav() { const ok = k => k >= 0 && k < this.N && this.area[k] >= 0 && !this.obs[k]; for (let k = 0; k < this.N; k++) { if (!ok(k)) { this.nav[k] = 0; continue; } let c = 1; for (let n = 0; n < 8 && c === 1; n++) if (!ok(k + N8[n * 2] + N8[n * 2 + 1] * GX)) c = 2; this.nav[k] = c; } },
  openDoor() { }, freeDoor() { }, openAreas() { }, reset() { this.open = new Set([0, 1, 2, 3, 4]); this.renav(); }, mark() { },
  init() {
    const n = this.HN, T = this.HT = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) T[j * n + i] = moonH(i / 2 + OX, j / 2 + OZ);
    for (let k = 0; k < this.N; k++) { const x = k % GX + OX + .5, z = (k / GX | 0) + OZ + .5; this.gh[k] = this.H(x, z); if (hypot(x, z) < LR - .3) this.area[k] = this.areaOf(x, z); for (const o of this.solids) if (o.r === undefined || o.r > .3) if (this.oD(o, x, z)[0] < .42) this.obs[k] = 1; }
    this.renav();
    // the dead come up anywhere: a loose grid of places over the whole plain
    const R = seeded(77); this.spawns = []; for (let z = -70; z <= 70; z += 7) for (let x = -70; x <= 70; x += 7) { const X = x + (R() - .5) * 4.5, Z = z + (R() - .5) * 4.5; if (hypot(X, Z) > 69) continue; if (!this.free(X, Z, this.H(X, Z), 1.3) || SPOTS.some(s => hypot(s.x - X, s.z - Z) < 2.6)) continue; const a = R() * TAU; this.spawns.push({ x: X, z: Z, a: this.areaOf(X, Z), dx: Math.sin(a), dz: Math.cos(a) }); }
  },
};
