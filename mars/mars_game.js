// Mars's own rules. There are few: everything is open and switched on from the start, perk machines land out of the sky, and the sun has a song for whoever looks at it through a sniper scope.
if (typeof Save !== 'undefined') { Save.MAP = globalThis.MAPID || 'mars'; Save.L = Save.L.filter(q => !['trunk', 'enforcer', 'egg', 'egg2', 'bus', 'heads', 'goals', 'forge2', 'cats', 'storm2', 'wheel', 'parts', 'torch', 'reaper', 'ghost', 'shrine'].includes(q.k)); }
if (typeof BWT !== 'undefined') BWT.mine = () => null;
G.nearLock = G.lockRay = () => { }; // no blue locks, no blue macaw
{ const s0 = G.start, near0 = G.near, sb0 = G.spinBox, su0 = G.setup, NOT = k => k === 'macaw' || GUNS[k].bow || k === 'rivet' || k === 'gold50' || k === 'sussurro';
  G.boxSpots = SPOTS.filter(s => s.k === 'crate'); G.wheelSpots = [{ k: 'wheel', x: 0, z: -400, f: 's' }];
  Object.assign(G, {
    outRound() { return false; }, upOpen() { return true; }, left3() { return { altars: 0, heads: 0 }; }, skyUp() { return false; },
    start() { s0.call(this); this.pow = 1; this.powT = -99; this.al = [ALN, ALN, ALN]; this.built.free = this.built.storm = 1; this.freeT = -99; this.skyD = -99; LP.fresh(); LSUN.fresh(); this.where = -1; if (this.P && !Net.on) this.P.yaw = 0; },
    // the guns only bird and bow maps have stay out of the box
    spinBox(c) { const out = {}; for (const k of Object.keys(GUNS)) if (NOT(k)) { out[k] = GUNS[k]; delete GUNS[k]; } try { sb0.call(this, c); } finally { const all = { ...GUNS }; for (const k of Object.keys(GUNS)) delete GUNS[k]; for (const k of MARGUNS) GUNS[k] = out[k] || all[k]; } },
    near() { const n = near0.call(this); if (n && n.k === 'crate' && n.cost) { n.txt = 'Supply Box'; } return n; },
  }); }
const MARGUNS = Object.keys(GUNS); // the order they came in, kept as it is
// ================================ perks from the sky ================================
// A perk machine is flown in every few rounds: a siren, a burning streak across the sky, and it slams down somewhere on the plain and stays there for the rest of the game.
// It costs what it costs at home. The host picks which one, where and when; everybody sees the same one come down in the same place.
const LP = {
  L: [], IDS: Object.keys(SOUPS), seq: [], FALL: 7, wait: 12, re: 0, base: null, T: {},
  // round 2 brings the first, then one every third round until they are all here
  due(r) { return r < 2 ? 0 : Math.min(this.IDS.length, 1 + Math.floor((r - 2) / 3)); }, next() { return this.L.length < this.IDS.length ? 2 + 3 * this.L.length : 0; },
  fresh() { this.clear(); this.seq = this.IDS.map((_, i) => i).sort(() => Math.random() - .5); this.wait = 12; this.re = 0; },
  clear() { this.L = []; this.T = {}; for (let i = SPOTS.length; i--;) if (SPOTS[i].lp) SPOTS.splice(i, 1); World.solids = World.solids.filter(o => !o.lp); if (this.base) World.obs.set(this.base); else this.base = World.obs.slice(); World.renav(); },
  // open flat ground in one of the five areas, away from everything you use and everybody who plays
  fits(x, z, f, R) { const y = World.H(x, z), F = FACE[f], fx = x - Math.sin(F) * 1.7, fz = z - Math.cos(F) * 1.7; if (hypot(x, z) > 69 || !World.free(x, z, y, 2.1) || !World.free(fx, fz, World.H(fx, fz), .8)) return false; let lo = 9, hi = -9; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, h = World.H(x + Math.cos(a) * .9, z + Math.sin(a) * .9); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > .22 || Math.abs(World.H(fx, fz) - y) > .3) return false;
    return !SPOTS.some(s => hypot(s.x - x, s.z - z) < 5) && !this.L.some(q => hypot(q.x - x, q.z - z) < 7) && !SITES.some(s => hypot(s.lx - x, s.lz - z) < 3.2) && !R.some(q => q && hypot(q.x - x, q.z - z) < 9); },
  spot() { const R = [G.P, ...(Net.on ? Net.others() : [])], n = SITES.map((s, i) => this.L.filter(q => World.areaOf(q.x, q.z) === i).length + Math.random() * .9), A = n.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); for (const i of A) for (let k = 0; k < 90; k++) { const a = rnd(TAU), r = rnd(7, 21), x = +(SITES[i].x + Math.cos(a) * r).toFixed(1), z = +(SITES[i].z + Math.sin(a) * r).toFixed(1); if (World.areaOf(x, z) !== i) continue; for (const f of ['s', 'n', 'e', 'w'].sort(() => Math.random() - .5)) if (this.fits(x, z, f, R)) return [x, z, f]; } return null; },
  // d: which perk, where, which way it looks, and how long ago it set out
  add(d) { if (!Array.isArray(d)) return; const i = d[0] | 0, id = this.IDS[i], x = +d[1], z = +d[2], f = d[3], t = clamp(+d[4] || 0, 0, 9999); if (!id || !Number.isFinite(x) || !Number.isFinite(z) || hypot(x, z) > 72 || !['s', 'n', 'e', 'w'].includes(f) || this.L.some(q => q.i === i)) return; const q = { i, id, x, z, f, t, a: (i * 2.4 + x * .13 + z * .07) % TAU, land: 0 }; this.L.push(q); if (t > this.FALL) this.set(q); else if (t < 3) { SKY.play('marsiren', undefined, undefined, 1, .2, 1, t); if (typeof Feel !== 'undefined') Feel.rum(.25, .2, 500); G.msg = { a: 'Watch the sky', b: 'A perk is coming down near ' + this.by(q), t: 4 }; } return q; },
  by: q => World.placeAt(q.x, q.z).replace('The ', 'the '),
  // it stands: a thing to buy from, to walk round, and to hide behind
  set(q) { q.land = 1; SPOTS.push({ k: 'soup', id: q.id, x: q.x, z: q.z, f: q.f, lp: 1 }); const o = { n: 'perk', lp: 1, t: 'b', x: q.x, z: q.z, hx: .62, hz: .36, yaw: FACE[q.f], h: 2.5 }; World.solids = [...World.solids, o]; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = World.ci(q.x + i, q.z + j); if (k >= 0 && World.oD(o, k % GX + OX + .5, (k / GX | 0) + OZ + .5)[0] < .42) World.obs[k] = 1; } World.renav(); },
  pack() { return this.L.map(q => [q.i, q.x, q.z, q.f, +q.t.toFixed(1)]); },
  tick(dt) { if (G.over) return; if (G.host) { const fly = this.L.some(q => !q.land); if (!fly && G.round >= 2 && !(G.wait > 0) && this.L.length < this.due(G.round)) { if ((this.wait -= dt) <= 0) { const i = this.seq.find(i => !this.L.some(q => q.i === i)), p = i === undefined ? null : this.spot(); this.wait = p ? 12 : 1; if (p) { this.add([i, ...p, 0]); Net.ev('lpod', this.pack()); this.re = 6; } } } if ((this.re -= dt) < 0) { this.re = 6; if (Net.on && this.L.length) Net.ev('lpod', this.pack()); } } // said again for anybody who came in late
    for (const q of this.L) { q.t = Math.min(q.t + dt, 9999); if (!q.land) { if (q.t >= this.FALL) this.slam(q); else this.burn(q, dt); } } },
  // where it is on its way down: it comes in low and fast from far off, then drops
  at(q, t = q.t) { const u = clamp(t / this.FALL, 0, 1), k = 1 - u, h = 150 * k * k, y = 104 * (1 - u * u * u); return [q.x + Math.cos(q.a) * h, World.H(q.x, q.z) + y, q.z + Math.sin(q.a) * h]; },
  burn(q, dt) { q.sm = (q.sm || 0) + dt * 22; while (q.sm > 1) { q.sm--; const p = this.at(q, q.t - Math.random() * dt); G.parts.push({ k: 2, x: p[0] + rnd(-.4, .4), y: p[1] + rnd(-.2, 1), z: p[2] + rnd(-.4, .4), s: rnd(.9, 1.5), gs: rnd(.8, 1.5), c: [.13, .10, .09], a: .42, t: 0, l: rnd(3, 5), vx: .8, vy: .2, vz: .5 }); if (Math.random() < .6) G.parts.push({ k: 1, x: p[0], y: p[1] + .8, z: p[2], s: .05, c: [1, .75, .35], a: 1, t: 0, l: rnd(.5, 1), vx: rnd(-3, 3), vy: rnd(1, 6), vz: rnd(-3, 3), g: 4, st: .05 }); } },
  slam(q) { this.set(q); const y = World.H(q.x, q.z), P = G.P, d = hypot(P.x - q.x, P.z - q.z), s = clamp(1.15 - d / 48, 0, 1); q.hit = G.t; SKY.play('marslam', q.x, q.z, 1.25, .35, .05, 0); G.shake = Math.max(G.shake, s * .95); if (typeof Feel !== 'undefined') Feel.rum(.35 + s * .65, .2 + s * .5, 200 + s * 350); G.lights.push({ x: q.x, y: y + 2, z: q.z, r: 24, c: [5, 2.6, 1.1], t: 0, l: .6 });
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + rnd(-.05, .05), v = rnd(4, 11); G.parts.push({ k: 2, x: q.x + Math.cos(a) * .9, y: y + rnd(.1, .5), z: q.z + Math.sin(a) * .9, s: rnd(.35, .8), gs: rnd(.9, 1.8), c: [.64, .38, .22], a: rnd(.5, .78), t: 0, l: rnd(1.4, 3.2), vx: Math.cos(a) * v, vy: rnd(.4, 2.6), vz: Math.sin(a) * v, dr: 1.8 }); if (i % 3 === 0) G.parts.push({ k: 1, x: q.x, y: y + .3, z: q.z, s: rnd(.02, .07), c: [.40, .20, .12], a: 1, t: 0, l: rnd(.8, 1.8), vx: Math.cos(a) * v * .7, vy: rnd(4, 11), vz: Math.sin(a) * v * .7, g: 6 }); if (i % 4 === 0) G.parts.push({ k: 2, x: q.x + rnd(-.6, .6), y: y + rnd(.5, 3), z: q.z + rnd(-.6, .6), s: rnd(.6, 1.2), gs: 1.2, c: [.62, .37, .23], a: .5, t: 0, l: rnd(2, 4), vx: rnd(-.6, 1.2), vy: rnd(.6, 2), vz: rnd(-.6, .9), dr: .8 }); }
    if (G.host) for (const z of G.zs) { const dx = z.x - q.x, dz = z.z - q.z, l = hypot(dx, dz); if (z.st && !z.dying && l < 5.5) try { G.knock(z, dx / (l || 1) * 9 * (1 - l / 7), dz / (l || 1) * 9 * (1 - l / 7), 2); } catch (e) { } }
    G.msg = { a: SOUPS[q.id].name, b: 'Landed near ' + this.by(q) + '. ' + SOUPS[q.id].cost.toLocaleString('en-US') + ' points', t: 4 }; },
};
Save.add('lperks', () => LP.pack().map(q => q.slice(0, 4)), v => { LP.clear(); for (const q of Save.list(v).slice(0, LP.IDS.length)) if (Array.isArray(q)) LP.add([...q.slice(0, 4), 9999]); });
// ================================ look at the sun through a sniper scope ================================
const LSUN = { on: 0, k: 0, told: 0, fresh() { this.k = 0; this.told = 0; if (this.on) this.stop(); },
  // 0 to 1: how squarely the scope is on the sun
  aim() { const P = G.P; if (!P || P.down || P.dead || G.over || P.ads < .9) return 0; const w = P.guns[P.cur], g = w && G.gs(w); if (!g || g.cls !== 'sniper') return 0; const D = G.dir(P.yaw, P.pitch), c = D[0] * SUN[0] + D[1] * SUN[1] + D[2] * SUN[2]; return c > Math.cos(.075) ? 1 : 0; },
  tick(dt) { const a = this.aim(); this.k = clamp(this.k + (a ? dt / .7 : -dt * 2), 0, 1); if (this.k >= 1 && !this.on && !LSong.playing()) { this.on = 1; LSong.play(); Net.ev('lsun', 0); if (!this.told) { this.told = 1; G.msg = { a: 'Sunlight', b: 'The sun is singing', t: 3.5 }; } } if (this.on && !LSong.playing()) this.on = 0; },
  stop() { this.on = 0; LSong.stop(); } };
// ================================ tied in ================================
{ const t0 = G.tick, h0 = Net.handle, go0 = G.gameOver, lv0 = Net.leave;
  G.tick = function (dt) { t0.call(this, dt); if (this.mode !== 'play' && !(Net.on && Net.playing)) return; if (!this.P) return; LP.tick(dt); LSUN.tick(dt); const a = World.areaOf(this.P.x, this.P.z), s = SITES[a], d = hypot(s.x - this.P.x, s.z - this.P.z); if (a !== this.where && (this.where < 0 || d < 24)) { this.where = a; this.whT = this.t; } };
  Net.handle = function (q, k, d) { if (k === 'lpod') { if (this.playing && !this.isHost && Array.isArray(d)) for (const q of d.slice(0, LP.IDS.length)) LP.add(q); return; } if (k === 'lsun') { if (this.playing && !LSong.playing()) { LSUN.on = 1; LSong.play(); } return; } h0.call(this, q, k, d); };
  G.gameOver = function (...a) { go0.apply(this, a); if (LSUN.on) LSUN.stop(); }; Net.leave = function (...a) { LSUN.stop(); return lv0.apply(this, a); }; }
// the pause board: what there is here, and where
if (typeof PLIST !== 'undefined') PLIST.groups = function () { const L = [], P = G.P, add = (t, fin, rows) => L.push({ t, fin, rows, n: rows.filter(r => r[0]).length }), c = G.crates[0];
  add('Perks', 'You have them all', Object.keys(SOUPS).map(k => { const q = LP.L.find(q => q.id === k); return [!!P.soups[k], SOUPS[k].name, P.soups[k] ? 'Yours' : q ? q.land ? World.placeAt(q.x, q.z) : 'Coming down now' : 'Not landed yet']; }));
  add('On the ground', '', [[false, 'Weapon Upgrade', AREAS[0]], [false, 'Supply Box', c && c.s ? World.placeAt(c.s.x, c.s.z) : '']]); return L; };
