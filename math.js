// Small maths helpers. Matrices are column-major Float32Array(16). Forward is -Z.
const M = {
  id() { const o = new Float32Array(16); o[0] = o[5] = o[10] = o[15] = 1; return o; },
  mul(o, a, b) {
    for (let c = 0; c < 4; c++) {
      const x = b[c * 4], y = b[c * 4 + 1], z = b[c * 4 + 2], w = b[c * 4 + 3];
      T16[c * 4] = a[0] * x + a[4] * y + a[8] * z + a[12] * w;
      T16[c * 4 + 1] = a[1] * x + a[5] * y + a[9] * z + a[13] * w;
      T16[c * 4 + 2] = a[2] * x + a[6] * y + a[10] * z + a[14] * w;
      T16[c * 4 + 3] = a[3] * x + a[7] * y + a[11] * z + a[15] * w;
    }
    o.set(T16); return o;
  },
  persp(o, fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); o.fill(0); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  ortho(o, l, r, b, t, n, f) { o.fill(0); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  // rotation order: Y * X * Z, then translation
  trs(o, x, y, z, ry, rx, rz, s = 1) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    o[0] = (cy * cz + sy * sx * sz) * s; o[1] = cx * sz * s; o[2] = (-sy * cz + cy * sx * sz) * s; o[3] = 0;
    o[4] = (-cy * sz + sy * sx * cz) * s; o[5] = cx * cz * s; o[6] = (sy * sz + cy * sx * cz) * s; o[7] = 0;
    o[8] = sy * cx * s; o[9] = -sx * s; o[10] = cy * cx * s; o[11] = 0;
    o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
  },
  // rigid inverse
  inv(o, m) {
    const s = 1 / (m[0] * m[0] + m[1] * m[1] + m[2] * m[2]);
    const a = m[0] * s, b = m[4] * s, c = m[8] * s, d = m[1] * s, e = m[5] * s, f = m[9] * s, g = m[2] * s, h = m[6] * s, i = m[10] * s, x = m[12], y = m[13], z = m[14];
    o[0] = a; o[1] = b; o[2] = c; o[3] = 0; o[4] = d; o[5] = e; o[6] = f; o[7] = 0; o[8] = g; o[9] = h; o[10] = i; o[11] = 0;
    o[12] = -(a * x + d * y + g * z); o[13] = -(b * x + e * y + h * z); o[14] = -(c * x + f * y + i * z); o[15] = 1; return o;
  },
  pt(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; },
};
const T16 = new Float32Array(16);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const TAU = Math.PI * 2;
const angd = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const hypot = (a, b = 0, c = 0, d = 0) => Math.sqrt(a * a + b * b + c * c + d * d); // the built-in one is slow and leaves litter behind
// seeded generator, so the map is identical on every device
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// tiling value noise, period p cells
const hash2 = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vnoise = (x, y, p, s) => { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = ((xi % p) + p) % p, b = (a + 1) % p, c = ((yi % p) + p) % p, d = (c + 1) % p; return lerp(lerp(hash2(a, c, s), hash2(b, c, s), u), lerp(hash2(a, d, s), hash2(b, d, s), u), v); };
const fbm = (x, y, p, s, o = 4) => { let v = 0, a = .5; for (let i = 0; i < o; i++) { v += a * vnoise(x, y, p, s + i); x *= 2; y *= 2; p *= 2; a *= .5; } return v / (1 - Math.pow(.5, o)); };
const noise3 = (x, y, z) => vnoise(x + z * 1.7, y - z * 1.3, 4096, 7);
