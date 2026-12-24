// Every surface in the game is drawn here from noise at load time. RGBA = normal x, normal y, brightness, wear mask.
function makeTextures(size, step) {
  const N = size, L = 12, out = new Uint8Array(N * N * 4 * L);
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
  layer(0, 4, (u, v) => { const n = f(u, v, 12, 1, 4); return [n, .80 + n * .4, 0]; });
  // stone setts, laid in rows and worn round at the edges
  layer(1, 11, (u, v) => { const wv = v + (f(u, v, 6, 3, 3) - .5) * .03, R = 14, k = Math.floor(wv * R) , b = wv * R - k, kk = ((k % R) + R) % R, uu = u * 9 + (kk & 1) * .5 + hash2(kk, 1, 3) * .3 + (f(u, v, 6, 7, 3) - .5) * .12, i = Math.floor(uu), a = uu - i, id = hash2(((i % 9) + 9) % 9, kk, 5); const da = Math.min(a, 1 - a) * 1.5, db = Math.min(b, 1 - b), e = Math.min(da, db), dome = smooth(0, .22, e), g = f(u, v, 48, 9, 3), big = f(u, v, 16, 13, 4); return [dome * .8 + g * .22 + big * .2 + id * .16, (.55 + id * .5 + (g - .5) * .5 + (big - .5) * .35) * (.30 + .7 * smooth(0, .12, e)), 1 - smooth(.02, .10, e)]; });
  layer(2, 7, (u, v) => { const P = 6, k = Math.floor(v * P), t = v * P - k, o = hash2(k, 0, 6), gap = 1 - smooth(0, .05, Math.min(t, 1 - t)); const g = fbm((u + o) * 4, v * 64, 64, 31 + k, 4), d = f(u, v, 5, 37, 5); return [g * .5 - gap, .62 + o * .35 + (g - .5) * .8 - gap * .5 + (d - .5) * .5, gap]; });
  layer(3, 11, (u, v) => { const r = Math.sin(u * TAU * 12), n = f(u, v, 6, 41, 6), d = fbm(u * 24, v * 3, 24, 45, 4), g = f(u, v, 40, 47, 3); const w = smooth(.40, .62, n * .55 + d * .45); return [r * .24 + n * .1 + g * .14 * w, .82 + r * .12 + (n - .5) * .4 + (g - .5) * .3 * w - w * .1, w]; });
  layer(4, 9, (u, v) => { const n = f(u, v, 5, 51, 6), g = f(u, v, 40, 57, 3), dr = fbm(u * 32, v * 3, 32, 59, 4); const px = Math.abs(((u * 2) % 1) - .5) * 2, py = Math.abs(((v * 2) % 1) - .5) * 2, seam = Math.max(smooth(.975, .99, px), smooth(.975, .99, py)); const rx = ((u * 32) % 1) - .5, ry = ((v * 32) % 1) - .5, near = (px > .90 && px < .955) || (py > .90 && py < .955), riv = near ? smooth(.34, .2, hypot(rx, ry)) : 0; const r = smooth(.40, .58, n * .7 + dr * .3 + seam * .15); return [n * .25 + g * .45 * r + riv * .5 - seam * .6, .86 + (g - .5) * .6 * r + (dr - .5) * .35 - seam * .5 + riv * .1, Math.min(1, r + seam * .4)]; });
  layer(5, 10, (u, v) => { const R = 12, k = Math.floor(v * R), uu = (u * 6 + (k & 1) * .5), i = Math.floor(uu), a = uu - i, b = v * R - k; const m = Math.min(smooth(.015, .06, Math.min(a, 1 - a)), smooth(.04, .14, Math.min(b, 1 - b))), o = hash2(i % 6, k, 7), g = f(u, v, 48, 61, 3), d = f(u, v, 5, 65, 5), chip = smooth(.62, .75, f(u, v, 20, 67, 3)); return [m * (.6 - chip * .4) + g * .35, (.48 + o * .5 + (g - .5) * .5) * (.45 + m * .55) * (.6 + d * .8), 1 - m]; });
  layer(6, 7, (u, v) => { const w = Math.sin(u * TAU * 80) * Math.sin(v * TAU * 80), n = f(u, v, 6, 71, 5), s = f(u, v, 4, 77, 5), fold = Math.abs(f(u, v, 5, 73, 3) - .5) * 2; return [w * .008 + n * .5 + fold * 1.1, .55 + n * .55 + w * .008 + fold * .25, smooth(.45, .65, s)]; });
  layer(7, 11, (u, v) => { const a = Math.abs(f(u, v, 6, 81, 5) - .5) * 2, g = f(u, v, 32, 85, 3); return [a * .9 + g * .5, .62 + a * .5 + (g - .5) * .6, a]; });
  layer(8, 3, (u, v) => { const n = f(u, v, 4, 91, 6), s = fbm(u * 40, v * 2, 40, 95, 4); return [n * .6, .55 + s * .9, n]; });
  // dead flesh: mottled, veined, torn
  layer(9, 9, (u, v) => { const n = f(u, v, 8, 101, 5), g = f(u, v, 40, 105, 3), vn = Math.abs(f(u, v, 7, 109, 4) - .5), vein = 1 - smooth(0, .028, vn), sore = smooth(.60, .72, f(u, v, 9, 113, 4)); return [n * .6 + g * .4 + vein * .25 - sore * .5, .74 + (n - .5) * .7 + (g - .5) * .35 - vein * .22, sore]; });
  layer(10, 7, (u, v) => { const n = f(u, v, 6, 121, 6), g = f(u, v, 48, 125, 3), px = Math.min(u, 1 - u), py = Math.min(Math.abs(v - .5), Math.min(v, 1 - v)), seam = 1 - smooth(.002, .009, Math.min(px, py)), cr = 1 - smooth(0, .010, Math.abs(f(u, v, 4, 127, 5) - .5)), s = fbm(u * 28, v * 2, 28, 129, 4), pit = smooth(.70, .78, f(u, v, 30, 131, 2)); return [n * .3 + g * .18 - seam * .6 - cr * .12 - pit * .22, .66 + (n - .5) * .7 + (g - .5) * .3 + (s - .5) * .5 - seam * .35 - cr * .25 - pit * .2, cr]; });
  layer(11, 4, (u, v) => { const g = f(u, v, 64, 141, 2), n = f(u, v, 6, 145, 5), scr = Math.pow(1 - Math.abs(fbm(u * 3 + v * 5, v * 60, 64, 149, 3) - .5) * 2, 18); return [g * .35 + scr * .2, .78 + (g - .5) * .35 + (n - .5) * .5 + scr * .5, smooth(.55, .75, n)]; });
  return { size: N, layers: L, data: out };
}
