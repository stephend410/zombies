// Mars's own rules. There are few: everything is open and switched on from the start, perks land out of the sky, and the sun has a song for whoever looks at it through a sniper scope.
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
// Now and then a small capsule comes down somewhere on the plain and lies there for a while with a light over it. Walk up to it and the perk is yours. The host decides, everybody sees the same ones
const LP = {
  L: [], got: new Set(), t: 0, n: 0, FALL: 2.4, STAY: 80,
  fresh() { this.L = []; this.got = new Set(); this.t = 18; this.n = 0; this.re = 0; },
  gap() { const n = 1 + Net.count(); return rnd(50, 85) / (1 + .45 * (n - 1)); },
  spot() { const R = G.targets ? G.targets() : [G.P]; for (let i = 0; i < 60; i++) { const a = rnd(TAU), r = Math.sqrt(Math.random()) * 66, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!World.free(x, z, World.H(x, z), 1.6) || SPOTS.some(s => hypot(s.x - x, s.z - z) < 4) || R.some(q => hypot(q.x - x, q.z - z) < 14) || this.L.some(q => hypot(q.x - x, q.z - z) < 22)) continue; return [x, z]; } return [0, 20]; },
  add(d, me) { const [id, k, x, z, age] = d; if (!SOUPS[k] || this.got.has(id) || this.L.some(q => q.id === id) || !Number.isFinite(x) || !Number.isFinite(z)) return; const l = hypot(x, z) || 1, s = Math.min(1, 72 / l); this.L.push({ id, k, x: x * s, z: z * s, t: clamp(+age || 0, 0, 200), land: 0 }); if (this.L.length > 12) this.L.shift(); void me; },
  tick(dt) {
    if (G.over || G.round < 1) return; if (G.host) {
      this.t -= dt; const max = 2 + Net.count(); if (this.t <= 0) { this.t = this.gap(); if (this.L.length < max) { const have = Object.keys(SOUPS), free = have.filter(k => !this.L.some(q => q.k === k)), want = free.filter(k => !G.P.soups[k]), k = pick(want.length && Math.random() < .75 ? want : free), [x, z] = this.spot(), d = [++this.n, k, +x.toFixed(1), +z.toFixed(1), 0]; this.add(d, 1); Net.ev('lpod', d); } }
      if ((this.re -= dt) < 0) { this.re = 6; if (Net.on) for (const q of this.L) Net.ev('lpod', [q.id, q.k, +q.x.toFixed(1), +q.z.toFixed(1), +q.t.toFixed(1)]); } } // said again for anybody who came in late
    const P = G.P; for (const q of this.L) { q.t += dt; const y = World.H(q.x, q.z);
      if (q.t < this.FALL) { if (Math.random() < dt * 50) { const h = this.high(q); G.parts.push({ k: 0, x: q.x, y: y + h + .5, z: q.z, s: .22, gs: -.1, c: [1, .72, .4], a: .7, t: 0, l: .5, vx: rnd(-.3, .3), vy: 1.5, vz: rnd(-.3, .3) }); } continue; }
      if (!q.land) { q.land = 1; if (q.t < this.FALL + 1) { Snd.play('lland', q.x, q.z); for (let i = 0; i < 26; i++) { const a = rnd(TAU), v = rnd(1.5, 4.5); G.parts.push({ k: 2, x: q.x + Math.cos(a) * .3, y: y + .1, z: q.z + Math.sin(a) * .3, s: rnd(.08, .16), gs: .5, c: [.50, .27, .17], a: .5, t: 0, l: rnd(.7, 1.5), vx: Math.cos(a) * v, vy: rnd(.5, 2.4), vz: Math.sin(a) * v, g: 2.4 }); } if (!(G.msg && G.msg.t > .8)) G.msg = { a: SOUPS[q.k].name, b: 'A perk just landed near ' + World.placeAt(q.x, q.z).replace('The ', 'the '), t: 3.2 }; } }
      if (!P.down && !P.dead && hypot(P.x - q.x, P.z - q.z) < 1.5 && Math.abs(P.y - y) < 2.2) { q.gone = 1; this.got.add(q.id); Net.ev('lpodgot', q.id); this.take(q.k); } else if (q.t > this.STAY) { q.gone = 1; this.got.add(q.id); } }
    this.L = this.L.filter(q => !q.gone); },
  // you have it already? Then it is another one you don't have, and with all of them it is points
  take(k) { const P = G.P, miss = Object.keys(SOUPS).filter(i => !P.soups[i]); if (P.soups[k]) k = miss.length ? pick(miss) : null; if (k) { G.soup(k); Snd.play('prize'); } else { G.pay(1000); Snd.play('prize'); G.msg = { a: 'You have every perk', b: '1,000 points instead', t: 2.4 }; } },
  high(q) { const k = clamp(q.t / this.FALL, 0, 1); return (1 - k) * (1 - k) * 60 * (1 - k * .3); },
};
// ================================ look at the sun through a sniper scope ================================
const LSUN = { on: 0, k: 0, told: 0, fresh() { this.k = 0; this.told = 0; if (this.on) this.stop(); },
  // 0 to 1: how squarely the scope is on the sun
  aim() { const P = G.P; if (!P || P.down || P.dead || G.over || P.ads < .9) return 0; const w = P.guns[P.cur], g = w && G.gs(w); if (!g || g.cls !== 'sniper') return 0; const D = G.dir(P.yaw, P.pitch), c = D[0] * SUN[0] + D[1] * SUN[1] + D[2] * SUN[2]; return c > Math.cos(.075) ? 1 : 0; },
  tick(dt) { const a = this.aim(); this.k = clamp(this.k + (a ? dt / .7 : -dt * 2), 0, 1); if (this.k >= 1 && !this.on && !LSong.playing()) { this.on = 1; LSong.play(); Net.ev('lsun', 0); if (!this.told) { this.told = 1; G.msg = { a: 'Sunlight', b: 'The sun is singing', t: 3.5 }; } } if (this.on && !LSong.playing()) this.on = 0; },
  stop() { this.on = 0; LSong.stop(); } };
// ================================ tied in ================================
{ const t0 = G.tick, h0 = Net.handle, go0 = G.gameOver, lv0 = Net.leave;
  G.tick = function (dt) { t0.call(this, dt); if (this.mode !== 'play' && !(Net.on && Net.playing)) return; if (!this.P) return; LP.tick(dt); LSUN.tick(dt); const a = World.areaOf(this.P.x, this.P.z), s = SITES[a], d = hypot(s.x - this.P.x, s.z - this.P.z); if (a !== this.where && (this.where < 0 || d < 24)) { this.where = a; this.whT = this.t; } };
  Net.handle = function (q, k, d) { if (k === 'lpod') { if (this.playing && !this.isHost && Array.isArray(d) && d.length === 5) LP.add(d); return; } if (k === 'lpodgot') { LP.got.add(d); LP.L = LP.L.filter(q => q.id !== d); return; } if (k === 'lsun') { if (this.playing && !LSong.playing()) { LSUN.on = 1; LSong.play(); } return; } h0.call(this, q, k, d); };
  G.gameOver = function (...a) { go0.apply(this, a); if (LSUN.on) LSUN.stop(); }; Net.leave = function (...a) { LSUN.stop(); return lv0.apply(this, a); }; }
// the pause board: what there is here, and where
if (typeof PLIST !== 'undefined') PLIST.groups = function () { const L = [], P = G.P, add = (t, fin, rows) => L.push({ t, fin, rows, n: rows.filter(r => r[0]).length }), c = G.crates[0];
  add('Perks', 'You have them all', Object.keys(SOUPS).map(k => { const q = LP.L.find(q => q.k === k); return [!!P.soups[k], SOUPS[k].name, P.soups[k] ? 'Yours' : q ? World.placeAt(q.x, q.z) : 'Not landed yet']; }));
  add('On the ground', '', [[false, 'Weapon Upgrade', AREAS[0]], [false, 'Supply Box', c && c.s ? World.placeAt(c.s.x, c.s.z) : '']]); return L; };
