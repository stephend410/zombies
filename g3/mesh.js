// Mesh building: hard-surface parts plus sculpted shapes (signed distance fields turned into meshes).
// Vertex layout, 28 bytes: position 3xf32, normal 4xi8, colour 4xu8, ext 4xu8 (material, glow, occlusion, 0), skin 4xu8 (bone a, bone b, weight, 0) or sign uv.
const MAT = { plain: 0, salt: 1, wood: 2, corr: 3, rust: 4, brick: 5, cloth: 6, crystal: 7, sign: 9, metal: 10, gloss: 11, flesh: 12, conc: 13, gun: 14 };
const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

class Mesh {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.s = []; this.i = []; }
  get nv() { return this.p.length / 3; }
  v(x, y, z, nx, ny, nz, col, mat = 0, glow = 0, ao = 1, s0 = 0, s1 = 0, s2 = 0) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(col[0], col[1], col[2]); this.e.push(mat, glow, ao); this.s.push(s0, s1, s2); return this.nv - 1;
  }
  tri(a, b, c) { this.i.push(a, b, c); }
  // flat quad, corners counter-clockwise from outside
  quad(a, b, c, d, col, mat = 0, glow = 0, uv) {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    if (hypot(ux, uy, uz) < 1e-6) { ux = c[0] - a[0]; uy = c[1] - a[1]; uz = c[2] - a[2]; }
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const q = [a, b, c, d].map((P, k) => this.v(P[0], P[1], P[2], nx, ny, nz, col, mat, glow, this.edge || 1, uv ? uv[k][0] : 0, uv ? uv[k][1] : 0));
    this.tri(q[0], q[1], q[2]); this.tri(q[0], q[2], q[3]); return this;
  }
  // box centred on x,y,z with a chamfer that catches the light
  box(x, y, z, w, h, d, col, mat = 0, bev = 0, glow = 0) {
    if (Mesh.low) { bev = 0; if (Math.max(w, h, d) < .09) return this; }
    const X = w / 2, Y = h / 2, Z = d / 2, b = Math.min(bev, X * .9, Y * .9, Z * .9);
    const P = (sx, sy, sz, ax) => [x + sx * (X - (ax === 0 ? 0 : b)), y + sy * (Y - (ax === 1 ? 0 : b)), z + sz * (Z - (ax === 2 ? 0 : b))];
    for (const s of [1, -1]) {
      this.quad(...(s > 0 ? [P(1, -1, 1, 0), P(1, -1, -1, 0), P(1, 1, -1, 0), P(1, 1, 1, 0)] : [P(-1, -1, -1, 0), P(-1, -1, 1, 0), P(-1, 1, 1, 0), P(-1, 1, -1, 0)]), col, mat, glow);
      this.quad(...(s > 0 ? [P(-1, 1, 1, 1), P(1, 1, 1, 1), P(1, 1, -1, 1), P(-1, 1, -1, 1)] : [P(-1, -1, -1, 1), P(1, -1, -1, 1), P(1, -1, 1, 1), P(-1, -1, 1, 1)]), col, mat, glow);
      this.quad(...(s > 0 ? [P(-1, -1, 1, 2), P(1, -1, 1, 2), P(1, 1, 1, 2), P(-1, 1, 1, 2)] : [P(1, -1, -1, 2), P(-1, -1, -1, 2), P(-1, 1, -1, 2), P(1, 1, -1, 2)]), col, mat, glow);
    }
    if (b > 0) {
      this.edge = .5; const lc = col.map(v => Math.min(1, v * 1.18 + .03));
      const E = (a, b2, c, d2, out) => { const n = [(b2[1] - a[1]) * (d2[2] - a[2]) - (b2[2] - a[2]) * (d2[1] - a[1]), (b2[2] - a[2]) * (d2[0] - a[0]) - (b2[0] - a[0]) * (d2[2] - a[2]), (b2[0] - a[0]) * (d2[1] - a[1]) - (b2[1] - a[1]) * (d2[0] - a[0])]; if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) this.quad(a, d2, c, b2, lc, mat, glow); else this.quad(a, b2, c, d2, lc, mat, glow); };
      for (const s of [1, -1]) for (const t of [1, -1]) {
        E(P(-1, s, t, 1), P(1, s, t, 1), P(1, s, t, 2), P(-1, s, t, 2), [0, s, t]);
        E(P(s, -1, t, 0), P(s, 1, t, 0), P(s, 1, t, 2), P(s, -1, t, 2), [s, 0, t]);
        E(P(s, t, -1, 0), P(s, t, 1, 0), P(s, t, 1, 1), P(s, t, -1, 1), [s, t, 0]);
        for (const u of [1, -1]) { const A = P(s, t, u, 0), B = P(s, t, u, 1), C = P(s, t, u, 2); E(A, B, C, C, [s, t, u]); }
      }
    }
    this.edge = 1; return this;
  }
  // surface of revolution. prof = [[radius, height], ...] along axis 'y' (or 'z' forward, 'x')
  lathe(x, y, z, prof, seg, col, mat = 0, axis = 'y', glow = 0, sm = true, colf) {
    if (Mesh.low) seg = seg > 12 ? Math.max(8, seg >> 1) : Math.max(4, Math.ceil(seg / 2));
    const map = (r, h, a) => { const u = Math.cos(a) * r, v = Math.sin(a) * r; return axis === 'y' ? [x + u, y + h, z - v] : axis === 'z' ? [x + u, y + v, z + h] : [x + h, y + u, z + v]; };
    const nm = (r, h, a) => { const u = Math.cos(a) * r, v = Math.sin(a) * r; return axis === 'y' ? [u, h, -v] : axis === 'z' ? [u, v, h] : [h, u, v]; };
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, h0] = prof[k], [r1, h1] = prof[k + 1]; let dr = r1 - r0, dh = h1 - h0; const l = hypot(dr, dh) || 1; const nr = dh / l, nh = -dr / l;
      const cc = colf ? colf(k) : col; const base = this.nv;
      for (let s = 0; s <= seg; s++) {
        const a = s / seg * TAU, a2 = sm ? a : a; const n = nm(nr, nh, a2), A = map(r0, h0, a), B = map(r1, h1, a);
        this.v(...A, ...n, cc, mat, glow); this.v(...B, ...n, cc, mat, glow);
      }
      for (let s = 0; s < seg; s++) { const q = base + s * 2; this.tri(q, q + 2, q + 3); this.tri(q, q + 3, q + 1); }
    }
    return this;
  }
  lat(x, y, z, p, ...a) { let A = 0; for (let i = 0; i < p.length - 1; i++) A += (p[i + 1][1] - p[i][1]) * (p[i][0] + p[i + 1][0]); return this.lathe(x, y, z, A < 0 ? [...p].reverse() : p, ...a); } // same, whichever way round the outline was given
  cyl(x, y, z, r, len, col, mat = 0, axis = 'z', seg = 12, glow = 0, r2 = r) {
    if (Mesh.low) { if (Math.max(r, len / 2) < .05) return this; return this.lathe(x, y, z, [[0, -len / 2], [r, -len / 2], [r2, len / 2], [0, len / 2]], seg, col, mat, axis, glow); }
    const b = Math.min(r * .18, len * .2); return this.lathe(x, y, z, [[0, -len / 2], [r - b, -len / 2], [r, -len / 2 + b], [r2, len / 2 - b], [r2 - b, len / 2], [0, len / 2]], seg, col, mat, axis, glow);
  }
  ball(x, y, z, r, col, mat = 0, seg = 10, glow = 0, sy = 1) { if (Mesh.low) { if (r < .035 && !glow) return this; seg = Math.min(seg, 7); } const p = []; const n = Math.max(4, seg / 2 | 0); for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; p.push([Math.max(0, Math.cos(a)) * r, Math.sin(a) * r * sy]); } return this.lathe(x, y, z, p, seg, col, mat, 'y', glow); }
  // tube between two points
  rod(a, b, r, col, mat = 0, seg = 6, r2 = r, glow = 0) {
    if (Mesh.low) { if (r < .012 && !glow && Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < 1.2) return this; seg = Math.min(seg, r > .08 ? 5 : 3); }
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d) || 1; d.forEach((v, i) => d[i] = v / l);
    const up = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let u = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]]; const ul = hypot(...u); u = u.map(v => v / ul);
    const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; const base = this.nv;
    for (let s = 0; s <= seg; s++) { const an = s / seg * TAU, c = Math.cos(an), q = Math.sin(an), n = [0, 1, 2].map(k => u[k] * c + w[k] * q); this.v(a[0] + n[0] * r, a[1] + n[1] * r, a[2] + n[2] * r, ...n, col, mat, glow); this.v(b[0] + n[0] * r2, b[1] + n[1] * r2, b[2] + n[2] * r2, ...n, col, mat, glow); }
    for (let s = 0; s < seg; s++) { const q = base + s * 2; this.tri(q, q + 2, q + 3); this.tri(q, q + 3, q + 1); }
    return this;
  }
  // jagged crystal spike
  spike(x, y, z, dx, dy, dz, len, r, col, mat = MAT.crystal, glow = 0, bone = 0) {
    const l = hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l; const up = Math.abs(dy) > .9 ? [1, 0, 0] : [0, 1, 0]; let u = [up[1] * dz - up[2] * dy, up[2] * dx - up[0] * dz, up[0] * dy - up[1] * dx]; const ul = hypot(...u); u = u.map(v => v / ul); const w = [dy * u[2] - dz * u[1], dz * u[0] - dx * u[2], dx * u[1] - dy * u[0]];
    const ring = (t, rr) => [0, 1, 2, 3, 4].map(k => { const a = k / 5 * TAU; return [0, 1, 2].map(j => [x, y, z][j] + [dx, dy, dz][j] * t + (u[j] * Math.cos(a) + w[j] * Math.sin(a)) * rr); });
    const A = ring(0, r), B = ring(len * .65, r * .8), tip = [x + dx * len, y + dy * len, z + dz * len]; const at = this.nv;
    for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; this.quad(A[k], A[j], B[j], B[k], col, mat, glow); this.quad(B[k], B[j], tip, tip, col, mat, glow); }
    for (let q = at; q < this.nv; q++) { this.s[q * 3] = bone; this.s[q * 3 + 1] = bone; this.s[q * 3 + 2] = 1; }
    return this;
  }
  // side profile [[z, y], ...] pushed out to width w, with bevelled edges that catch the light
  ext(prof, x, w, col, mat = MAT.gun, b = .003, glow = 0) {
    let A = 0; const n = prof.length; for (let i = 0; i < n; i++) { const p = prof[i], q = prof[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; } const P = A < 0 ? [...prof].reverse() : prof; const nr = P.map((p, i) => { const q = P[(i + 1) % n], dz = q[0] - p[0], dy = q[1] - p[1], l = hypot(dz, dy) || 1; return [dy / l, -dz / l]; }); const ins = P.map((p, i) => { const a = nr[(i + n - 1) % n], c = nr[i], mx = a[0] + c[0], my = a[1] + c[1], k = Math.min(2.2, 2 / Math.max(.3, mx * mx + my * my)) * b; return [p[0] - mx * k, p[1] - my * k]; }); const H = w / 2, lc = col.map(v => Math.min(1, v * 1.2 + .012)); const V = (p, X) => [x + X, p[1], p[0]];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.quad(V(P[i], b - H), V(P[i], H - b), V(P[j], H - b), V(P[j], b - H), col, mat, glow); this.edge = .5; this.quad(V(P[i], H - b), V(ins[i], H), V(ins[j], H), V(P[j], H - b), lc, mat, glow); this.quad(V(ins[i], -H), V(P[i], b - H), V(P[j], b - H), V(ins[j], -H), lc, mat, glow); this.edge = 1; }
    const id = P.map((_, i) => i); const cr = (a, c, d) => (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]); let guard = 0; while (id.length > 2 && guard++ < 400) { for (let k = 0; k < id.length; k++) { const a = ins[id[(k + id.length - 1) % id.length]], c = ins[id[k]], d = ins[id[(k + 1) % id.length]]; if (cr(a, c, d) <= 1e-12 && id.length > 3) { if (Math.abs(cr(a, c, d)) < 1e-12) { id.splice(k, 1); break; } continue; } if (id.some(q => { const p = ins[q]; return p !== a && p !== c && p !== d && cr(a, c, p) > 0 && cr(c, d, p) > 0 && cr(d, a, p) > 0; })) continue; this.quad(V(a, H), V(d, H), V(c, H), V(c, H), col, mat, glow); this.quad(V(a, -H), V(c, -H), V(d, -H), V(d, -H), col, mat, glow); id.splice(k, 1); break; } }
    return this;
  }
  add(m, mtx, bone) {
    const o = this.nv; const R = mtx || M.id();
    for (let k = 0; k < m.nv; k++) {
      const q = M.pt(R, m.p[k * 3], m.p[k * 3 + 1], m.p[k * 3 + 2]); const nx = m.n[k * 3], ny = m.n[k * 3 + 1], nz = m.n[k * 3 + 2];
      let a = R[0] * nx + R[4] * ny + R[8] * nz, b = R[1] * nx + R[5] * ny + R[9] * nz, c = R[2] * nx + R[6] * ny + R[10] * nz; const l = hypot(a, b, c) || 1;
      this.p.push(...q); this.n.push(a / l, b / l, c / l); this.c.push(m.c[k * 3], m.c[k * 3 + 1], m.c[k * 3 + 2]); this.e.push(m.e[k * 3], m.e[k * 3 + 1], m.e[k * 3 + 2]);
      if (bone !== undefined) this.s.push(bone, bone, 1); else this.s.push(m.s[k * 3], m.s[k * 3 + 1], m.s[k * 3 + 2]);
    }
    for (const k of m.i) this.i.push(k + o); return this;
  }
  pack() {
    const n = this.nv, b = new ArrayBuffer(n * 28), f = new Float32Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b);
    for (let k = 0; k < n; k++) {
      f[k * 7] = this.p[k * 3]; f[k * 7 + 1] = this.p[k * 3 + 1]; f[k * 7 + 2] = this.p[k * 3 + 2]; const o = k * 28 + 12;
      for (let j = 0; j < 3; j++) { i8[o + j] = Math.round(clamp(this.n[k * 3 + j], -1, 1) * 127); u8[o + 4 + j] = clamp(this.c[k * 3 + j], 0, 1) * 255; }
      u8[o + 8] = this.e[k * 3]; u8[o + 9] = clamp(this.e[k * 3 + 1], 0, 1) * 255; u8[o + 10] = clamp(this.e[k * 3 + 2], 0, 1) * 255;
      const sg = this.e[k * 3] === MAT.sign; u8[o + 12] = sg ? this.s[k * 3] * 255 : this.s[k * 3]; u8[o + 13] = sg ? this.s[k * 3 + 1] * 255 : this.s[k * 3 + 1]; u8[o + 14] = this.s[k * 3 + 2] * 255;
    }
    // a corner with no direction at all gets that of the faces it belongs to: on a real graphics card one such corner is a broken dot, and the glow makes a black square of it
    let Z = null; for (let k = 0; k < n; k++) { const o = k * 28 + 12; if (!i8[o] && !i8[o + 1] && !i8[o + 2]) (Z ||= new Map()).set(k, [0, 0, 0]); }
    if (Z) { const I = this.i, P = this.p; for (let t = 0; t < I.length; t += 3) { const q = [Z.get(I[t]), Z.get(I[t + 1]), Z.get(I[t + 2])]; if (!q[0] && !q[1] && !q[2]) continue; const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], X = P[c] - P[a], Y = P[c + 1] - P[a + 1], W = P[c + 2] - P[a + 2], N = [y * W - z * Y, z * X - x * W, x * Y - y * X]; for (const v of q) if (v) { v[0] += N[0]; v[1] += N[1]; v[2] += N[2]; } } for (const [k, v] of Z) { const l = Math.hypot(v[0], v[1], v[2]), o = k * 28 + 12; if (l > 1e-12) for (let j = 0; j < 3; j++) i8[o + j] = Math.round(v[j] / l * 127); if (!i8[o] && !i8[o + 1] && !i8[o + 2]) i8[o + 1] = 127; } }
    return { v: u8, i: n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), n: this.i.length, big: n > 65535 };
  }
}

// ---- sculpting: smooth-blended capsules, ellipsoids and boxes -> mesh (surface nets) ----
// prim: {t:'c' capsule a,b,r,r2 | 'e' ellipsoid a,r[3] | 'b' box a,h[3],r, k blend, col, mat, bone, glow, cut}
const cap = (a, b, r, r2, o) => ({ t: 'c', a, b, r, r2, ...o });
const ell = (a, r, o) => ({ t: 'e', a, r, ...o });
const bx = (a, h, r, o) => ({ t: 'b', a, h, r, ...o });
function primD(q, x, y, z) {
  if (q.t === 'c') { const a = q.a, b = q.b, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0, 1); const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (q.r + (q.r2 - q.r) * h); }
  if (q.t === 'e') { const r = q.r, px = (x - q.a[0]), py = (y - q.a[1]), pz = (z - q.a[2]); const k0 = hypot(px / r[0], py / r[1], pz / r[2]), k1 = hypot(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2])); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; }
  const dx = Math.abs(x - q.a[0]) - q.h[0], dy = Math.abs(y - q.a[1]) - q.h[1], dz = Math.abs(z - q.a[2]) - q.h[2]; return hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0) - q.r;
}
const primC = (q, x, y, z) => { let d = primD(q, x, y, z); if (q.cuts) for (const c of q.cuts) d = Math.max(d, -primD(c, x, y, z)); return d; };
function sculpt(prims, cell, opt = {}) {
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const q of prims) if (!q.cut) { const P = q.t === 'c' ? [q.a, q.b] : [q.a], R = q.t === 'c' ? [Math.max(q.r, q.r2), Math.max(q.r, q.r2), Math.max(q.r, q.r2)] : q.t === 'e' ? q.r : q.h.map(h => h + q.r); for (const a of P) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], a[k] - R[k]); hi[k] = Math.max(hi[k], a[k] + R[k]); } }
  const pad = cell * 2.5; lo = lo.map(v => v - pad); hi = hi.map(v => v + pad);
  const N = lo.map((v, k) => Math.ceil((hi[k] - v) / cell) + 1), [nx, ny, nz] = N; const F = new Float32Array(nx * ny * nz); const bump = opt.bump || 0, bs = opt.bumpScale || 14;
  const field = (x, y, z) => { let d = 1e9; for (const q of prims) { const e = primC(q, x, y, z); if (q.cut) { d = Math.max(d, -e); continue; } const k = q.k ?? .03; if (k <= 0) { d = Math.min(d, e); continue; } const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } if (bump && d < cell * 3) d += (noise3(x * bs + 50, y * bs + 50, z * bs + 50) - .5) * bump; if (opt.disp && d < cell * 3 && d > -cell * 3) d += opt.disp(x, y, z); return d; };
  const Q = 5, far = Q * cell * 1.9 + bump; for (let K = 0; K < nz; K += Q) for (let J = 0; J < ny; J += Q) for (let I = 0; I < nx; I += Q) { // skip blocks that are nowhere near the surface
    const c = field(lo[0] + (I + 2) * cell, lo[1] + (J + 2) * cell, lo[2] + (K + 2) * cell), skip = Math.abs(c) > far; for (let k = K; k < Math.min(nz, K + Q); k++) for (let j = J; j < Math.min(ny, J + Q); j++) for (let i = I; i < Math.min(nx, I + Q); i++) F[i + nx * (j + ny * k)] = skip ? c : field(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell); }
  const m = new Mesh(), idx = new Int32Array(nx * ny * nz).fill(-1), P = []; const at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, sx = 0, sy = 0, sz = 0; const g = []; for (let q = 0; q < 8; q++) g.push(F[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]);
    for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b)) { const A = g[q], B = g[q | b]; if ((A < 0) !== (B < 0)) { const t = A / (A - B); c++; sx += (q & 1) + (b === 1 ? t : 0); sy += (q >> 1 & 1) + (b === 2 ? t : 0); sz += (q >> 2) + (b === 4 ? t : 0); } }
    if (c) { idx[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + sx / c) * cell, lo[1] + (j + sy / c) * cell, lo[2] + (k + sz / c) * cell); }
  }
  const e = cell * .6, solid = prims.filter(q => !q.cut);
  for (let v = 0; v < P.length; v += 3) {
    const x = P[v], y = P[v + 1], z = P[v + 2]; let a = field(x + e, y, z) - field(x - e, y, z), b = field(x, y + e, z) - field(x, y - e, z), c = field(x, y, z + e) - field(x, y, z - e); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
    let q0 = null, d0 = 1e9, b1 = -1, e0 = 1e9, e1 = 1e9, bb = 0;
    for (const q of solid) { const d = primC(q, x, y, z) - (q.pri || 0); if (d < d0) { d0 = d; q0 = q; } const bn = q.bone || 0; if (d < e0) { if (bn !== bb) { e1 = e0; b1 = bb; } e0 = d; bb = bn; } else if (d < e1 && bn !== bb) { e1 = d; b1 = bn; } }
    const w = b1 < 0 ? 1 : clamp(.5 + (e1 - e0) / .12, .5, 1); let col = q0.col; if (opt.color) col = opt.color(q0, x, y, z, a, b, c) || col;
    const ao = clamp(.55 + field(x + a * .06, y + b * .06, z + c * .06) / .06 * .45, .35, 1);
    m.v(x, y, z, a, b, c, col, q0.mat || 0, q0.glow || 0, ao, bb, b1 < 0 ? bb : b1, w);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[at(i, j, k)] < 0; const f = (o, A, B, C, D) => { if (A < 0 || B < 0 || C < 0 || D < 0) return; if (o) { m.tri(A, B, C); m.tri(A, C, D); } else { m.tri(A, C, B); m.tri(A, D, C); } };
    if (s !== F[at(i + 1, j, k)] < 0) f(s, idx[at(i, j - 1, k - 1)], idx[at(i, j, k - 1)], idx[at(i, j, k)], idx[at(i, j - 1, k)]);
    if (s !== F[at(i, j + 1, k)] < 0) f(s, idx[at(i - 1, j, k - 1)], idx[at(i - 1, j, k)], idx[at(i, j, k)], idx[at(i, j, k - 1)]);
    if (s !== F[at(i, j, k + 1)] < 0) f(s, idx[at(i - 1, j - 1, k)], idx[at(i, j - 1, k)], idx[at(i, j, k)], idx[at(i - 1, j, k)]);
  }
  return m;
}
