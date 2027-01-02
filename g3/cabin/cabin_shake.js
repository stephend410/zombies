// The controller shakes only for: your own shots and blows that land, what hits you, going down, a real fall, a blast close by, the switch and a door close by. Always short, never on and on.
// Before this it also shook with every heartbeat below 50 health, every small step down in the snow, blasts 16 metres away and through floors, machines somebody else used, and without a break while the wrapping station woke up.
const Shake = {
  ON: 0, MAX: 260, BOOM: 2.5, HURT: 280, DOOR: 5, SWITCH: 14, FALL: 9.5, // longest shake in ms; metres past the edge of a blast; ms between two for being hit; metres from a door, from the switch; how fast you must land (metres a second)
  AUTO: { k: .5, ms: 55, gap: 260 }, // a gun that keeps firing: only the first shot is full strength, the ones after are this part of it, this short, until this many ms without a shot
  tH: -9e9, tS: -9e9, log: null,
  allow(f, me, a) { this.ON++; try { return f.apply(me, a); } finally { this.ON--; } },
  close(x, y, z, r) { const P = G.P; return !!P && !P.dead && Math.abs(P.y - y) < 2.8 && hypot(P.x - x, P.z - z) < r; },
};
{
  const r0 = Feel.rum, s0 = Feel.shot, t0 = Feel.tick, T = Shake; Feel.rum = function (k, w, ms) { if (!T.ON && G.mode === 'play') return false; ms = Math.min(ms, T.big ? 420 : T.MAX); if (T.log) T.log.push([+G.t.toFixed(2), +k.toFixed(2), +w.toFixed(2), Math.round(ms)]); return r0.call(this, k, w, ms); };
  Rum.low = () => [0, 0]; Rum.seq = function (L) { const q = L.find(q => q[0] <= 0); if (q) Feel.rum(q[1], q[2], q[3]); }; Rum.q = [];
  Feel.shot = function (g) { const n = performance.now(), on = n - T.tS < T.AUTO.gap && (g.auto || g.burst); T.tS = n; if (!on) return T.allow(s0, this, [g]); const c = this.GUN[g.cls] || this.GUN.rifle, q = g.quiet ? .6 : 1, A = T.AUTO; T.ON++; try { return this.rum(c[0] * A.k * q, c[1] * A.k * q, Math.min(A.ms, 30000 / (g.rpm || 600))); } finally { T.ON--; } };
  const h0 = G.hurt, b0 = G.boom, d0 = G.goDown, a0 = G.stab, s1 = G.shBash, f0 = G.doorFx, p0 = G.setPower, l0 = G.loose, P0 = Snd.play; Object.assign(G, {
    hurt(...a) { const n = performance.now(); if (n - T.tH < T.HURT) return h0.apply(this, a); const P = this.P, hp = P.hp, sh = P.shield && P.shield.hp; const r = T.allow(h0, this, a); if (P.hp < hp || P.shield && P.shield.hp < sh) T.tH = n; return r; },
    boom(x, y, z, r, ...a) { return T.close(x, y, z, r + T.BOOM) ? T.allow(b0, this, [x, y, z, r, ...a]) : b0.call(this, x, y, z, r, ...a); },
    goDown(...a) { T.big = 1; try { return T.allow(d0, this, a); } finally { T.big = 0; } },
    stab(...a) { const n = this.stats ? this.stats.hits : 0, r = a0.apply(this, a); if (this.stats && this.stats.hits > n) T.allow(Feel.rum, Feel, [.62, .7, 110]); return r; },
    shBash(...a) { return T.allow(s1, this, a); }, loose(...a) { return T.allow(l0, this, a); },
    doorFx(i) { const d = DOORS[i], x = (d.r[0] + d.r[2]) / 2, z = (d.r[1] + d.r[3]) / 2; return T.close(x, World.dy(d), z, T.DOOR) ? T.allow(f0, this, [i]) : f0.call(this, i); },
    setPower(...a) { const s = SPOTS.find(s => s.k === 'power'); return s && T.close(s.x, World.H(s.x, s.z, 0), s.z, T.SWITCH) ? T.allow(p0, this, a) : p0.apply(this, a); },
  });
  Snd.play = function (k, x, ...a) { const P = G.P; if (k === 'land' && (x === undefined || x === null) && P && -P.vy > T.FALL || k === 'shbreak' && (x === undefined || x === null)) return T.allow(P0, this, [k, x, ...a]); return P0.call(this, k, x, ...a); };
  Feel.tick = function (dt) { t0.call(this, dt); if (G.P && G.P.dead && !T.was) this.hush(); T.was = G.P && G.P.dead; };
}
