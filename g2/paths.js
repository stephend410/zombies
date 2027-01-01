// Nobody stands frozen. Two kinds of corner used to stop the dead for good: a nook you could stand in that no path led to (then every one of them walked straight at you into a wall and stayed there), and a square one of them could be pushed onto that no path left.
// The first: the way to you now leads to the nearest square that people can really get to. The second: whoever stands on such a square heads for the nearest one with a way.
{ const f0 = World.flow, s0 = World.step, MIN = 60;
  World.flow = function (x, z, out, y) {
    f0.call(this, x, z, out, y); const N = this.N; let n = 0; for (let i = 0; i < out.length && n < MIN; i++) if (out[i] < 65535) n++; if (n >= MIN) return;
    const k = this.ci(x, z); if (k < 0) return; const h = y === undefined ? this.H(x, z) : y, c0 = k % GX, r0 = k / GX | 0, L = [];
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const a = c0 + i, c = r0 + j; if (a < 0 || c < 0 || a >= GX || c >= GZ) continue; const m = c * GX + a; for (const e of [m, m + N]) { if (!this.nav[e] || out[e] < 65535 || this.area[m] < 0) continue; const X = a + OX + .5, Z = c + OZ + .5, dh = Math.abs(this.nh(e) - h); if (dh > 2.6) continue; L.push([hypot(X - x, Z - z) + dh * 2.2 + (this.clearLine(X, Z, x, z, this.nh(e), h) ? 0 : 1.5), X, Z, this.nh(e)]); } }
    L.sort((a, b) => a[0] - b[0]); for (let i = 0; i < Math.min(6, L.length); i++) { f0.call(this, L[i][1], L[i][2], out, L[i][3]); n = 0; for (let q = 0; q < out.length && n < MIN; q++) if (out[q] < 65535) n++; if (n >= MIN) return; }
  };
  World.step = function (n, f) { const m = s0.call(this, n, f); if (m >= 0 || n < 0 || f[n] < 65535) return m; const N = this.N, k = n % N, c0 = k % GX, r0 = k / GX | 0, h = this.nh(n); let b = -1, bd = 1e9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const a = c0 + i, c = r0 + j; if (!i && !j || a < 0 || c < 0 || a >= GX || c >= GZ) continue; const q = c * GX + a; for (const e of [q, q + N]) { if (f[e] === 65535 || !this.nav[e]) continue; const dh = this.nh(e) - h; if (dh > .75) continue; const d = i * i + j * j + (dh < -.75 ? 3 : 0) + f[e] * .001; if (d < bd) { bd = d; b = e; } } } return b; };
  World.flow.raw = f0; World.step.raw = s0;
}
