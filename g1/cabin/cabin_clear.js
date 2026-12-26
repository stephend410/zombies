// Silent Night, indoors: nothing holds you. Between the furniture there were some 160 slots too narrow to pass and wide enough to get into. This file closes them, without a wall anybody sees:
// a place counts as open if a round thing .80 m across fits there (2.12: it was 1.2 m, and corners with one way in were shut too. Whatever looks open has to be open; nook: 1 shuts them again). What is left has soft edges all round, and everybody (you, the dead, the helpers) slides along them. Worked out from the furniture list when the game starts, so furniture can be moved freely.
const CLR = {
  S: 8, R: .40, nook: 0, X0: -46, Z0: -5, X1: 40, Z1: 34, F: [null, null], on: 1, // squares to a metre, how much room it takes, and where it applies
  // 2.14: a few corners where somebody fits but .80 m doesn't: there .66 is enough. [x0, z0, x1, z1, upstairs]
  LOOSE: [[8.9, 27.6, 11, 29.7, 0], [-17, 29, -14.6, 30.9, 0], [27.2, 16.2, 29.4, 20.6, 0], [29.2, 19, 30.8, 20.6, 0], [31.2, 11.6, 32.8, 17.2, 0], [9.2, 6.6, 10.8, 8.9, 0], [-44.6, 8.4, -43.2, 11.6, 0], [11.8, 18.6, 13.4, 20.1, 0], [22.6, 30, 24.2, 32.6, 0], [-11, 16.8, -9.6, 18.2, 1], [-14.2, 5.6, -12.2, 6.9, 1], [13.5, 8.4, 14.9, 9.9, 1]],
  tight(lv, k) { const x = this.X0 + (k % this.w + .5) / this.S, z = this.Z0 + ((k / this.w | 0) + .5) / this.S; return this.LOOSE.some(q => q[4] === lv && x > q[0] && x < q[2] && z > q[1] && z < q[3]); },
  small(o) { return o.h <= 1.15 && !o.keep && (o.t === 'c' ? o.r : Math.max(o.hx, o.hz)) <= .37; }, // anything you could kick aside stops nobody
  make(lv) {
    const S = this.S, w = this.w = (this.X1 - this.X0) * S, h = this.h = (this.Z1 - this.Z0) * S, B = new Uint8Array(w * h), W = World, X0 = this.X0, Z0 = this.Z0;
    const box = (x0, z0, x1, z1, f, v = 1) => { for (let j = Math.max(0, Math.floor((z0 - Z0) * S)); j < Math.min(h, Math.ceil((z1 - Z0) * S)); j++) for (let i = Math.max(0, Math.floor((x0 - X0) * S)); i < Math.min(w, Math.ceil((x1 - X0) * S)); i++) { const x = X0 + (i + .5) / S, z = Z0 + (j + .5) / S; if (!f || f(x, z)) B[j * w + i] = v; } };
    for (let z = Z0; z < this.Z1; z++) for (let x = X0; x < this.X1; x++) { const k = W.ci(x + .5, z + .5); if (W.area[k] < 0 && !(lv && W.deck[k])) box(x, z, x + 1, z + 1); } // upstairs an edge with no wall and no rail stays open: you can still drop off it
    for (const s of W.spans) if (s.d < 0 && (lv ? s.y1 > HI + .35 && s.y0 < HI + 1.6 : s.y1 > (s.x0 < -30 ? CY : LO) + .35 && s.y0 < LO + 1.2)) { const a = s.x1 - s.x0 < .2 ? .06 : 0, b = s.z1 - s.z0 < .2 ? .06 : 0; box(s.x0 - a, s.z0 - b, s.x1 + a, s.z1 + b, (x, z) => x > s.x0 - a && x < s.x1 + a && z > s.z0 - b && z < s.z1 + b); }
    for (const r of W.rails) { if (r[5] !== undefined) continue; /* a hole in the railing, boarded or not: the boards stop you, not the soft edge */ const up = r[4] !== 'c' && r[4] > 4; if (r[4] === 'c' || up === !!lv) box(Math.min(r[0], r[2]) - .07, Math.min(r[1], r[3]) - .07, Math.max(r[0], r[2]) + .07, Math.max(r[1], r[3]) + .07); }
    const V = B.slice(); // walls and rails, before the furniture
    for (const o of lv ? UPS : W.solids) { if (this.small(o) || o.h <= .30) continue; const q = o.t === 'c' ? o.r : hypot(o.hx, o.hz); box(o.x - q - .1, o.z - q - .1, o.x + q + .1, o.z + q + .1, (x, z) => W.oD(o, x, z)[0] < .03); }
    const D = this.far(B, w, h), C = new Uint8Array(w * h), R = this.R; for (let k = 0; k < C.length; k++) C[k] = D[k] > R || D[k] > .33 && this.tight(lv ? 1 : 0, k) ? 1 : 0; this.B ||= []; this.B[lv] = B;
    // nooks with one way in go too, and what is left of their mouths is a shallow dip you roll over. A passage with two ends stays
    const Q = 1.0, Z = new Uint8Array(w * h); for (let k = 0; k < Z.length; k++) Z[k] = D[k] > Q ? 1 : 0; const O = this.far(Z, w, h), T = new Int32Array(w * h), st = [], N = [1, -1, w, -w]; let id = 0; const HS = k => { const a = W.area[W.ci(X0 + (k % w + .5) / S, Z0 + ((k / w | 0) + .5) / S)]; return a > 0 && a < 9; }; if (this.nook) for (let k = 0; k < C.length; k++) { if (!C[k] || T[k] || O[k] <= Q - R + .15 || !lv && !HS(k)) continue; id++; const L = [k], M = []; T[k] = id; for (let e = 0; e < L.length; e++) for (const n of N) { const m = L[e] + n; if (!C[m] || T[m] === id) continue; T[m] = id; if (O[m] <= Q - R + .15) M.push(m); else L.push(m); }
      // how many mouths: groups of squares, at the edge of this nook, that touch the open floor
      let mouths = 0; const S1 = new Set(M); for (const m of M) { if (!S1.has(m)) continue; mouths++; st.push(m); S1.delete(m); while (st.length) { const c = st.pop(); for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) { const n = c + b * w + a; if (S1.has(n)) { S1.delete(n); st.push(n); } } } } for (const m of M) T[m] = 0; if (mouths === 1 || !M.length && L.length < 200) for (const e of L) C[e] = 0; }
    return this.F[lv] = this.near(C, V, w, h);
  },
  // the same, but the way to the open floor may not go through a wall: whoever lands behind a sofa comes back into the room, not out into the snow
  near(C, V, w, h) {
    const F = this.far(C, w, h), S = this.S, src = new Int32Array(w * h).fill(-1), E = new Float32Array(w * h).fill(1e9), Q = Array.from({ length: 80 }, () => []), N = [1, -1, w, -w]; for (let k = 0; k < C.length; k++) if (C[k]) { src[k] = k; E[k] = 0; if (N.some(n => C[k + n] === 0)) Q[0].push(k); }
    for (let d = 0; d < 80; d++) for (let e = 0; e < Q[d].length; e++) { const k = Q[d][e]; if (Math.floor(E[k] * 2) !== d) continue; const s = src[k], sx = s % w, sy = s / w | 0; for (const n of N) { const m = k + n; if (m < 0 || m >= C.length || V[m]) continue; const q = Math.hypot(m % w - sx, (m / w | 0) - sy); if (q < E[m] - 1e-4 && q < 39) { E[m] = q; src[m] = s; Q[Math.max(d, Math.floor(q * 2))].push(m); } } }
    for (let k = 0; k < F.length; k++) if (!V[k]) { const q = Math.min(9, E[k] / S); if (q > F[k] + .07) F[k] = q; } return F;
  },
  // metres from each square to the nearest marked one (exact, one pass each way)
  far(M, w, h) {
    const INF = 1e9, G = new Float32Array(w * h), n = Math.max(w, h), f = new Float32Array(n), v = new Int32Array(n), t = new Float32Array(n + 1);
    const line = (get, put, m) => { for (let i = 0; i < m; i++) f[i] = get(i); let k = -1; for (let q = 0; q < m; q++) { if (f[q] >= INF) continue; let s = -INF; while (k >= 0) { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); if (s <= t[k]) k--; else break; } if (k < 0) s = -INF; k++; v[k] = q; t[k] = s; t[k + 1] = INF; } if (k < 0) { for (let i = 0; i < m; i++) put(i, INF); return; } let j = 0; for (let i = 0; i < m; i++) { while (j < k && t[j + 1] < i) j++; put(i, (i - v[j]) ** 2 + f[v[j]]); } };
    for (let x = 0; x < w; x++) line(j => M[j * w + x] ? 0 : INF, (j, d) => { G[j * w + x] = d; }, h); for (let y = 0; y < h; y++) line(i => G[y * w + i], (i, d) => { G[y * w + i] = d; }, w); for (let k = 0; k < G.length; k++) G[k] = Math.min(9, Math.sqrt(G[k]) / this.S); return G;
  },
  // how far off the open floor this is (0: on it), read between the squares
  at(lv, x, z) { const F = this.F[lv] || this.make(lv), S = this.S, w = this.w, u = (x - this.X0) * S - .5, v = (z - this.Z0) * S - .5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= w - 1 || j >= this.h - 1) return 0; const a = u - i, b = v - j, k = j * w + i, p = F[k] + (F[k + 1] - F[k]) * a, q = F[k + w] + (F[k + w + 1] - F[k + w]) * a; return p + (q - p) * b; },
  lv(x, z, y) { const W = World, k = W.ci(x, z); if (k < 0) return -1; const up = y > HI - .85 && (W.deck[k] || W.uar[k] >= 0) ? 1 : 0; if (!up && W.kind[k] === 2) return -1; /* on the big stairs only the rails count */ if (Math.abs(y - (up ? HI : W.H(x, z, 0))) > .3) return -1; /* in the air, or up on something */ return up; },
  slide(p, r, y) {
    if (!this.on || r > this.R - .035 || p.z < this.Z0 + 1.2 || p.z > this.Z1 - 1.2) return; const lv = this.lv(p.x, p.z, y); if (lv < 0) return; const lim = this.R - r;
    for (let n = 0; n < 4; n++) { const d = this.at(lv, p.x, p.z) - lim; if (d <= .004) return; const e = .16; let gx = this.at(lv, p.x + e, p.z) - this.at(lv, p.x - e, p.z), gz = this.at(lv, p.x, p.z + e) - this.at(lv, p.x, p.z - e); const l = Math.hypot(gx, gz); if (l < 1e-3) return; const s = Math.min(d, .12); const X = p.x - gx / l * s, Z = p.z - gz / l * s; if (World.wallLine(p.x, p.z, X, Z, y + 1, 0, 0)) return; p.x = X; p.z = Z; }
  },
  dump() { const k = 2, o = { x0: this.X0, z0: this.Z0, s: 1 / this.S, k, w: this.w / k, h: this.h / k, F: [] }; for (const lv of [0, 1]) { this.F[lv] || this.make(lv); const L = []; for (let j = 0; j < this.h; j += k) { let s = ''; for (let i = 0; i < this.w; i += k) s += this.F[lv][j * this.w + i] > this.R && !this.B[lv][j * this.w + i] ? 'x' : '.'; L.push(s); } o.F.push(L); } return o; },
};
// the big stairs have sides: whoever is on them stays between the rails, whoever is beside them stays beside them. Before, the dead walked in and out through the banisters. Jumping over is still free
CLR.sides = function (p, r, y) {
  if (p.z < STR[1] + .1 || p.z > STR[3] - .1) return; const c = World.climbY(p.z); if (c < LO + .30) return; const m = Math.min(r, .34) - .02;
  for (const s of [-1, 1]) { const X = s < 0 ? STR[0] : STR[2], d = (p.x - X) * s; if (d > m || d < -m) continue; if (Math.abs(y - c) < .55 && c - LO > .55 || Math.abs(y - c) < .2) p.x = X - s * m; else if (y < c - .2) p.x = X + s * m; }
};
// and nobody plans a straight line through them: they go round to the foot of the stairs
CLR.cross = (ax, az, bx, bz) => { for (const X of [STR[0], STR[2]]) if ((ax - X) * (bx - X) < 0) { const z = az + (bz - az) * (X - ax) / (bx - ax); if (z > STR[1] - .3 && z < STR[3] + .35) return true; } return false; };
{ const c0 = World.clearLine; World.clearLine = function (ax, az, bx, bz) { return !(CLR.on && CLR.cross(ax, az, bx, bz)) && c0.apply(this, arguments); }; }
{
  const W = World, i0 = W.init, p0 = W.push, f0 = W.free, m0 = W.mark;
  W.init = function () { for (const L of [OBST, UPS]) for (let i = L.length; i--;) if (CLR.small(L[i]) && L[i].z > -5) L.splice(i, 1); CLR.F = [null, null]; return i0.apply(this, arguments); };
  W.push = function (p, r, y, rail) { p0.call(this, p, r, y, rail); if (!CLR.on || p.z < -4 || CLR.busy) return; const x = p.x, z = p.z; CLR.sides(p, r, y ?? LO); CLR.slide(p, r, y ?? LO); if (p.x !== x || p.z !== z) { p0.call(this, p, r, y, rail); CLR.slide(p, r, y ?? LO); } };
  W.free = function (x, z, y, r = .36) { if (!f0.call(this, x, z, y, r)) return false; if (!CLR.on || r > CLR.R - .035 || z < CLR.Z0 + 1.2 || z > CLR.Z1 - 1.2) return true; const lv = CLR.lv(x, z, y); return lv < 0 || CLR.at(lv, x, z) <= CLR.R - r + .03; };
  // the dead plan their way over the open floor only
  W.mark = function () { m0.apply(this, arguments); if (!CLR.on) return; for (let z = CLR.Z0 + 1; z < CLR.Z1 - 1; z++) for (let x = CLR.X0; x < CLR.X1; x++) { const k = this.ci(x + .5, z + .5); if (this.area[k] >= 0 && this.kind[k] !== 2 && CLR.at(0, x + .5, z + .5) > .50) this.obs[k] = 1; if (this.deck[k] && CLR.at(1, x + .5, z + .5) > .50) this.uobs[k] = 1; } };
}
