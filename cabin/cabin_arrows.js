// The way to the power: one line of candy-striped arrows, painted by somebody who knew they would have to find the switch in the dark. From the yard through the front door to the big switch in the Cellar, and nowhere else.
// The way is worked out once on the finished map, through the doors that can be opened before the power is on, so it follows the doors and the furniture wherever they are. They go out one after the other when the power comes on.
const Arrows = {
  GAP: 4.3, FIRST: 3.2, LEN: 1.18, SHUT: .07, // metres between two, metres in front of where you start, how long one is, seconds between two going out
  L: null, way: null,
  near(x, z, r) { return !!this.L && this.L.some(a => !a.wall && hypot(a.x - x, a.z - z) < r); },
  // ---- the way: squares first, then as straight as a person walks
  find() {
    const W = World, s = SPOTS.find(s => s.k === 'power'); if (!s) return []; const f = new Uint16Array(W.N * 2), sv = W.doorOpen, F = FACE[s.f], sx = s.x - Math.sin(F) * 1.0, sz = s.z - Math.cos(F) * 1.0, P = [], at = [.5, 42.6]; W.doorOpen = DOORS.map(d => d.pw || d.rl ? 0 : 1);
    try {
      W.renav(); W.flow(sx, sz, f, W.H(sx, sz, 0)); let k = W.node(at[0], at[1], YD); if (k < 0 || f[k] > 60000) return []; const N = W.N;
      for (let g = 0; g < 900; g++) { const q = k % N, i = q % GX, j = q / GX | 0; P.push([i + OX + .5, j + OZ + .5, W.nh(k)]); if (!f[k]) break; let b = f[k], bk = -1; for (let n = 0; n < 8; n++) { const a = i + N8[n * 2], c = j + N8[n * 2 + 1]; if (a < 0 || c < 0 || a >= GX || c >= GZ) continue; for (let l = 0; l < 2; l++) { const m = c * GX + a + l * N; if (f[m] < b && !W.shutE(k, m, n) && !W.thru(k, m)) { b = f[m]; bk = m; } } } if (bk < 0) break; k = bk; } P.push([sx, sz, W.H(sx, sz, 0)]);
      // cut the corners a person would cut
      const free = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / .3); let y = a[2]; for (let i = 0; i <= n; i++) { const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n), h = W.H(x, z, y); if (Math.abs(h - y) > .5 || !W.free(x, z, h, .62)) return false; y = h; } return true; }, Q = [P[0]]; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 60); while (j > i + 1 && !free(P[i], P[j])) j--; Q.push(P[j]); i = j; } return Q;
    } finally { W.doorOpen = sv; W.renav(); }
  },
  // the point s metres along, and which way it goes there
  along(Q, s) { for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], l = hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === Q.length - 1) { const t = clamp(s / (l || 1), 0, 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; } s -= l; } return Q[0]; },
  lay() {
    if (this.L) return this.L; const Q = this.way = this.find(), W = World, L = this.L = []; if (Q.length < 2) return L; let T = 0; for (let i = 1; i < Q.length; i++) T += hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); const door = (x, z) => DOORS.some(d => !d.up && x > d.r[0] - .5 && x < d.r[2] + .5 && z > d.r[1] - .5 && z < d.r[3] + .5), n = Math.max(1, Math.round((T - this.FIRST - 1.2) / this.GAP)), gap = (T - this.FIRST - 1.2) / n;
    for (let i = 0; i <= n; i++) { let best = null; for (const o of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6]) { const s = this.FIRST + i * gap + o; if (s > T - .9) continue; const p = this.along(Q, s), y = W.H(p[0], p[1], p[2]), k = W.ci(p[0], p[1]); if (W.kind[k] && W.kind[k] !== 4) continue; /* not on steps */ if (door(p[0], p[1]) || !W.free(p[0], p[1], y, .60)) continue; const a = this.along(Q, s - .5), b = this.along(Q, Math.min(T, s + 1.1)); best = { x: p[0], z: p[1], y, a: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) }; if (Math.abs(W.H(b[0], b[1], y) - y) > .6) { best = null; continue; } break; } if (best && !L.some(q => hypot(q.x - best.x, q.z - best.z) < 2)) L.push(best); }
    return L;
  },
  // ---- one arrow: a shaft and two short bars, all in slanting red and cream, brushed on by hand
  mesh(q, no) {
    const m = new Mesh(), W = World, R = [.50, .022, .018], C = [.66, .60, .50], c = Math.cos(q.a), s = Math.sin(q.a), g = seeded(700 + no), out = !W.roof[W.ci(q.x, q.z)], up = out ? .035 : .022; let lift = 0;
    const P = (u, v) => { const x = -s * u + c * v, z = -c * u - s * v, wx = q.x + x, wz = q.z + z; return [x, (q.wall ? 0 : W.H(wx, wz, q.y) - q.y) + up + lift, z]; };
    const bar = (a, b, w, n) => { const l = hypot(b[0] - a[0], b[1] - a[1]), U = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], V = [-U[1], U[0]], sl = w * .55, at = (t, v) => { const j = v * w * (1 + .06 * Math.sin(t * 9 + no)); return P(a[0] + U[0] * t + V[0] * j, a[1] + U[1] * t + V[1] * j); }; for (let i = 0; i < n; i++) { const t0 = l * i / n, t1 = l * (i + 1) / n - .004, col = (i & 1 ? C : R).map(k => k * (.9 + g() * .2)), e = t => clamp(t, 0, l), A = at(e(t0 - sl), -1), B = at(e(t1 - sl), -1), D = at(e(t0 + sl), 1), E = at(e(t1 + sl), 1); m.quad(D, E, B, A, col, 0, this.GLOW); } };
    const h = this.LEN / 2; bar([-h, 0], [h - .16, 0], .080, 10); bar([h - .52, .37], [h, .01], .080, 7); lift = .004; bar([h - .52, -.37], [h, -.01], .080, 7); return m;
  },
  GLOW: .28,
};
{
  const l0 = View.load, q0 = View.quest; Object.assign(View, {
    *load(R, mk) { yield* l0.call(this, R, mk); if (!R || !R.mesh) return; yield 'Painting the way to the switch'; if (!World.nav) World.renav(); this.arM = Arrows.lay().map((q, i) => R.mesh(Arrows.mesh(q, i))); },
    quest(dt, t) { q0.call(this, dt, t); const L = Arrows.L, E = this.arM; if (!L || !E || G.mode === 'menu' || !G.P) return; const e = this.cam.eye, n = L.length, gone = G.pow ? G.t - (G.powT || 0) : -1; if (gone > n * Arrows.SHUT + 1.2) return;
      for (let i = 0; i < n; i++) { const q = L[i], d = hypot(q.x - e[0], q.z - e[2]); if (d > 30 || Math.abs(q.y - e[1]) > 5.5) continue; const k = gone < 0 ? 1 : 1 - smooth(.3, 1, gone - (n - 1 - i) * Arrows.SHUT); if (k <= .01) continue; this.R.draw(E[i], M.trs(M.id(), q.x, q.y, q.z, 0, 0, 0, k), AROPT); if (d < 16) this.R.part(q.x, q.y + .05, q.z, .85 * k, 1, .32, .26, (.075 + .03 * Math.sin(t * 1.6 - i * .9)) * k, 0, 0, 0, 4); } },
  });
}
const AROPT = { noshadow: 1 };
