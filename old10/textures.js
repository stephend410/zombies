// Every surface in the game is drawn here from noise at load time. Layer = MAT id. RGBA = normal x, normal y, brightness, wear mask.
function makeTextures(size, step) {
  const N = size, L = 9, out = new Uint8Array(N * N * 4 * L);
  const H = new Float32Array(N * N), B = new Float32Array(N * N), W = new Float32Array(N * N);
  const layer = (l, str, fn) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = fn(x / N, y / N); H[y * N + x] = r[0]; B[y * N + x] = r[1]; W[y * N + x] = r[2] || 0; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const o = (l * N * N + y * N + x) * 4, dx = (H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N]) * str, dy = (H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]) * str, k = 1 / hypot(dx, dy, 1);
      out[o] = 128 - dx * k * 127; out[o + 1] = 128 - dy * k * 127; out[o + 2] = clamp(B[y * N + x], 0, 2) * 127; out[o + 3] = clamp(W[y * N + x], 0, 1) * 255;
    }
    step && step(l);
  };
  const f = (u, v, p, s, o) => fbm(u * p, v * p, p, s, o);
  layer(0, 3, (u, v) => { const n = f(u, v, 12, 1, 4); return [n, .86 + n * .28, 0]; });
  // dried salt: polygon plates with raised edges
  const C = 6, pts = []; for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) pts.push([i + .15 + hash2(i, j, 3) * .7, j + .15 + hash2(i, j, 4) * .7]);
  layer(1, 5, (u, v) => {
    const wx = u * C + (f(u, v, 8, 21, 3) - .5) * .5, wy = v * C + (f(u, v, 8, 25, 3) - .5) * .5, ci = Math.floor(wx), cj = Math.floor(wy); let a = 9, b = 9, id = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = ((ci + i + C) % C) + ((cj + j + C) % C) * C, p = pts[q], d = hypot(ci + i + p[0] % 1 - wx, cj + j + p[1] % 1 - wy); if (d < a) { b = a; a = d; id = q; } else if (d < b) b = d; }
    const e = b - a, rim = smooth(.0, .05, e) * (1 - smooth(.06, .2, e)), crack = 1 - smooth(0, .035, e), g = f(u, v, 40, 5, 3); return [rim * .55 - crack * .5 + g * .22 + hash2(id, 1, 9) * .05, .9 + rim * .16 - crack * .42 + (g - .5) * .16 + (hash2(id, 1, 8) - .5) * .1, crack];
  });
  layer(2, 5, (u, v) => { const P = 6, k = Math.floor(v * P), t = v * P - k, o = hash2(k, 0, 6), gap = 1 - smooth(0, .05, Math.min(t, 1 - t)); const g = fbm((u + o) * 4, v * 64, 64, 31 + k, 3), ring = Math.sin((u * 2 + g * 2 + o * 9) * 6.28 * 2); const end = Math.abs(((u + o) % 1) - .5) < .004 ? 1 : 0; return [g * .35 - gap - end * .8 + ring * .03, .78 + o * .3 + (g - .5) * .55 - gap * .55 - end * .4, gap]; });
  layer(3, 9, (u, v) => { const r = Math.sin(u * TAU * 12), n = f(u, v, 6, 41, 5), d = fbm(u * 24, v * 3, 24, 45, 3); return [r * .22 + n * .1, .9 + r * .1 + (n - .5) * .2, smooth(.52, .72, n * .7 + d * .4)]; });
  layer(4, 6, (u, v) => { const n = f(u, v, 5, 51, 6), g = f(u, v, 32, 57, 3); const r = smooth(.50, .66, n); return [n * .3 + g * .3 * r - r * .1, .92 + (g - .5) * .4 * r, r]; });
  layer(5, 7, (u, v) => { const R = 12, k = Math.floor(v * R), uu = (u * 6 + (k & 1) * .5), i = Math.floor(uu), a = uu - i, b = v * R - k; const m = Math.min(smooth(.02, .07, Math.min(a, 1 - a)), smooth(.05, .16, Math.min(b, 1 - b))), o = hash2(i % 6, k, 7), g = f(u, v, 40, 61, 3); return [m * .5 + g * .3, (.68 + o * .42 + (g - .5) * .3) * (.55 + m * .45), 1 - m]; });
  layer(6, 4, (u, v) => { const w = Math.sin(u * TAU * 64) * Math.sin(v * TAU * 64), n = f(u, v, 6, 71, 5), s = f(u, v, 3, 77, 4); return [w * .12 + n * .5, .72 + n * .5 + w * .06, smooth(.5, .7, s)]; });
  layer(7, 9, (u, v) => { const a = Math.abs(f(u, v, 6, 81, 4) - .5) * 2, g = f(u, v, 24, 85, 3); return [a * .7 + g * .4, .8 + a * .4 + (g - .5) * .3, a]; });
  layer(8, 4, (u, v) => { const n = f(u, v, 10, 91, 5); return [n * .6, .8 + n * .4, n]; });
  return { size: N, layers: L, data: out };
}
