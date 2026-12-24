// Looking stays in your hands. Shared by every map; load it after game.js. The stick's own part of the fix is calm() in input.js.
{
  // a worn stick that keeps coming to rest off its middle gets a wider dead zone, once it has done so at the same distance after three real pushes. A thumb never holds that still, and nothing is ever taken off a push
  const N = () => ({ hi: -1e9, f: 0, x: 0, y: 0, t: 0, s: [], d: 0, got: 1 }), c0 = In.calm; let L = [N(), N()], id = null;
  In.calm = function (pad, a) {
    const now = performance.now(), k = pad.id + '|' + pad.index; if (k !== id) { id = k; L = [N(), N()]; } const w = a.slice(0, 4); c0.call(this, pad, a);
    for (let i = 0; i < 2; i++) { const q = L[i], x = w[i * 2] || 0, y = w[i * 2 + 1] || 0, l = Math.hypot(x, y);
      if (l > .55) { q.hi = now; q.got = 0; } if (Math.hypot(x - q.x, y - q.y) > .008) { q.x = x; q.y = y; q.t = now; }
      if (l > .26) q.f = 0; else if (!q.f) q.f = now - q.hi < 250 ? 1 : 2; // 1: it sprang back by itself
      if (!q.got && q.f === 1 && now - q.t > 700) { q.got = 1; q.s.push(l); if (q.s.length > 3) q.s.shift(); if (q.s.length === 3) { const m = Math.max(...q.s), n = Math.min(...q.s); q.d = m > .1 && m - n < .06 ? Math.min(.28, m + .05) : 0; } }
      const D = q.d, dz = Cfg.dead, X = a[i * 2] || 0, Y = a[i * 2 + 1] || 0, h = Math.hypot(X, Y); if (D > dz && h > 0) { const z = h < D ? 0 : ((h - D) / (.96 - D) * (.96 - dz) + dz) / h; a[i * 2] = X * z; a[i * 2 + 1] = Y * z; } }
  };
  // aiming down the sights still leans the view towards a zombie you are nearly on, but over a tenth of a second and half as far, never as a jump
  G.snap = function () { if (!Cfg.assist || In.mode === 'keys') return; const a = this.aimAt(.16); if (a) this.P.snp = [clamp(a.dyaw, -.10, .10), clamp(a.dpit, -.07, .07)]; };
  const lk = G.look; G.look = function (dt, ...r) { const P = this.P, s = P && P.snp; if (s) { const k = 1 - Math.exp(-dt * 26); P.yaw += s[0] * k; P.pitch += s[1] * k; s[0] *= 1 - k; s[1] *= 1 - k; if (Math.abs(s[0]) + Math.abs(s[1]) < .002) P.snp = null; } return lk.call(this, dt, ...r); };
  // several hits at once shake the view like one, not like all of them added up
  const h0 = G.hurt; G.hurt = function (...a) { const s = this.shake; h0.apply(this, a); if (this.shake > s) this.shake = Math.min(this.shake, Math.max(s, .42)); };
}
