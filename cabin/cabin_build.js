// Puts the whole place together while the game loads: signs, the house, what is in it, the grounds, and the light that is laid down ahead of time.
function buildWorld() {
  const W = World, chunks = new Map(), at = (x, z, y = 0) => { const u = y >= HI ? 'u' : y < -.5 ? 'c' : '', k = u + Math.floor((x + 200) / 16) + ',' + Math.floor((z + 200) / 16); let m = chunks.get(k); if (!m) chunks.set(k, m = new Mesh()); return m; };
  at.fine = n => (x, z, y = 0) => { const u = y >= HI ? 'u' : y < -.5 ? 'c' : '', k = 'f' + n + u + Math.floor((x + 200) / 16) + ',' + Math.floor((z + 200) / 16); let m = chunks.get(k); if (!m) { chunks.set(k, m = new Mesh()); m.fine = n; } return m; };
  const R = seeded(2412); buildHouse(W, at, R); if (typeof buildRooms === 'function') buildRooms(W, at, R); if (typeof buildOut === 'function') buildOut(W, at, R); if (typeof hangPlans === 'function') hangPlans(W, at); if (Mesh.low) return chunks; W.mark(); W.renav();
  const keep = {}; for (const k of ['lamps', 'fireB', 'pumps', 'poles', 'bulbs', 'solids', 'lights']) keep[k] = W[k]; for (const k of ['lamps', 'fireB', 'pumps', 'poles', 'bulbs']) W[k] = []; W.solids = [...keep.solids]; W.lights = []; let lo; Mesh.low = 1; try { lo = buildWorld(); } finally { Mesh.low = 0; Object.assign(W, keep); }
  for (const [k, m] of chunks) { m.vk = k; if (!m.fine) m.low = lo.get(k); } return [...chunks.values()];
}
function buildLightMap() { // seen from above: how open the sky is. The colour comes from the lamps
  const w = GX * 2, h = GZ * 2, d = new Uint8Array(w * h * 4), W = World; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i / 2 + OX + .25, z = j / 2 + OZ + .25, k = W.ci(x, z), a = W.area[k], o = j * w + i; let op = k >= 0 && W.roof[k] ? .22 : W.deck[k] ? .5 : 1, nd = 3; if (a >= 0) for (const s of W.solids) if (Math.abs(s.x - x) < 5 && Math.abs(s.z - z) < 5) nd = Math.min(nd, Math.max(0, W.oD(s, x, z)[0])); W.near(x, z, 1.6, s => { if (s.lv === 0 && !s.g) nd = Math.min(nd, hypot(x - clamp(x, s.x0, s.x1), z - clamp(z, s.z0, s.z1))); return false; }); op *= .60 + .40 * smooth(0, 1.6, nd); d[o * 4 + 3] = op * 255; } return { w, h, d, rect: [OX, OZ, 1 / GX, 1 / GZ] };
}
// a lamp's light stops at thin walls and floors too
Lamps.clear = function (ax, ay, az, bx, by, bz) {
  const W = World, dx = bx - ax, dy = by - ay, dz = bz - az, l = hypot(dx, dy, dz), n = Math.ceil(l / .16); let Y0 = ay; for (let i = 1; i < n; i++) { const t = i / n, s = t * l, X = ax + dx * t, Y = ay + dy * t, Z = az + dz * t, k = W.ci(X, Z); if (k < 0) { Y0 = Y; continue; } if (s > .3) { const L = W.sp[k]; if (L && l - s > .1) for (const q of L) if (!q.g && q.d < 0 && X > q.x0 && X < q.x1 && Z > q.z0 && Z < q.z1 && Y > q.y0 && Y < q.y1) return 0; if (W.deck[k] && (Y0 - HI + .1) * (Y - HI + .1) < 0) return 0; if (W.roof[k] && (Y0 - W.cl[k] - .1) * (Y - W.cl[k] - .1) < 0) return 0; if (W.area[k] < 0 && s > .7 && l - s > .5 && Y < W.gh[k] + 1.2) return 0; } Y0 = Y; } return 1;
};
