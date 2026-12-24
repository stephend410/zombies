// What makes Silent Night its own map and not Favela in the snow. Loaded last. Nothing in here, or in this folder, reaches Favela.

// ---- frames. The moon throws no shadow through a roof, and dry floors need no mirror: both were drawn over again every frame
function cabIn(m) { const W = World, k = W.ci(m[12], m[14]); return k >= 0 && W.roof[k] === 1 && m[13] < (W.cl[k] < 50 ? W.cl[k] : TOPC); }
Renderer.prototype.wetView = function (cam) { const e = cam.eye, r = POND; return e[1] < 6 && hypot(e[0] - r[0], e[2] - r[1]) < 15 && !cabIn([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, e[0], e[1], e[2]]); };

// ---- the bows stay in Favela: not in the present, not in its spin, not in the Armory
const cabBows = Object.keys(GUNS).filter(k => GUNS[k].bow); for (const k of cabBows) GUNS[k].box = 0; // once everything has loaded they also leave every list of guns (see load, below)

// ---- nothing flies off to fetch a power-up, and no gum pulls them in
G.pkKind = () => -1;
{ const i = GUMS.findIndex(g => g.id === 'magnet'); if (i >= 0) GUMS.splice(i, 1); }

// ---- Not Today saves you once. Then it is gone until you get another
{ const t0 = G.tick; G.tick = function (dt) { t0.call(this, dt); const P = this.P; if (P && P.gum && P.gum.rain && !P.rain) delete P.gum.rain; }; }

// ---- Weapon Upgrade opens with three rolls of wrapping paper, one by each fireplace. No torches, nothing to burn
TC.altar = s => { const a = s.n, got = (G.al[a] | 0) >= ALN; if (got) return null; return { txt: 'Hold to take the wrapping paper', sub: 'Three rolls open Weapon Upgrade. ' + altLeft().length + ' still out there', build: 1, act: () => { if ((G.al[a] | 0) < ALN) { Net.ev('tcal', a); TC.flow(a); } } }; };
TC.take = TC.put = () => { }; TC.light = n => TC.flow(n); TC.flow = n => { if (G.al[n] >= ALN) return; const s = TC.spot(n), y = World.H(s.x, s.z); TC.so[n] = TCN; G.setAl(n, ALN); for (let i = 0; i < 14; i++) G.parts.push({ k: 0, x: s.x, y: y + 1, z: s.z, s: rnd(.02, .04), c: [[1, .3, .2], [.3, .9, .4], [1, .85, .4]][i % 3], a: 1, t: 0, l: rnd(.5, 1.1), vx: rnd(-1.6, 1.6), vy: rnd(.6, 2.6), vz: rnd(-1.6, 1.6), g: 4 }); };
altarFire = (f0 => function (s, y, d, dt, t) { const n = s.n, v = G.al[n], l = AFL[n]; if (d > 40) return; const o = AFO; o.seed = .17 + n * .29; o.lx = o.lz = 0; o.w = 1.0; o.a = .95; o.heat = .85; o.smoke = .6; o.sparks = .7; o.light = 1.2; o.glow = 1; void v; void l; void f0; Fire.at(s.x, y + .40, s.z, .52 + .03 * Math.sin(t * 1.3 + n), dt, o); })(altarFire);
// a roll of paper with a ribbon round it, leaning where the torch used to stand
function makeRoll(low) { const m = new Mesh(), n = low ? 8 : 18, P = [[.62, .05, .05], [.90, .84, .70]], H = .92, r = .058, N = 11; for (let i = 0; i < N; i++) m.lathe(0, -.30 + i * H / N, 0, [[r, 0], [r, H / N]], n, P[i % 2], MAT.cloth); m.lathe(0, H - .30, 0, [[r, 0], [r * .92, .004], [r * .5, .004], [r * .5, -.05], [0, -.05]], n, [.55, .42, .26], MAT.cloth); m.lathe(0, -.30, 0, [[0, 0], [r, 0]], n, [.55, .42, .26], MAT.cloth); m.lathe(0, .13, 0, [[r + .004, -.026], [r + .007, 0], [r + .004, .026]], n, [.10, .42, .16], MAT.gloss); if (!low) giftBow(m, 0, .001, [.1, .42, .16], 4); return m; }
{ const l0 = View.load, q0 = View.quest; Object.assign(View, {
  *load(R, mk) { yield* l0.call(this, R, mk); this.rollM = R.mesh(makeRoll(0)); this.tcM = null; for (const k of cabBows) Object.defineProperty(GUNS, k, { value: GUNS[k], enumerable: false, configurable: true, writable: true }); yield 'Cutting the paper'; },
  quest(dt, t) { q0.call(this, dt, t); if (!this.rollM || !G.P) return; const R = this.R, e = this.cam.eye;
    for (let n = 0; n < 3; n++) { if ((G.al[n] | 0) >= ALN) continue; const q = TC.at(n), d = hypot(q.x - e[0], q.z - e[2]); if (d > 40) continue; R.draw(this.rollM, TC.M0(n)); R.part(q.x, q.y + .2, q.z, .5, 1, .78, .34, .05 + .03 * Math.sin(t * 2.4 + n), 0, 0, 0, 0); if (d < 14) R.light(q.x, q.y + .5, q.z, 2.6, .35, .26, .12); }
    // the light over the Mystery Presents: a tall one you can follow from anywhere under the sky, and a warm glow indoors
    const c = G.crates && G.crates[0]; if (c && G.mode !== 'menu' && !(c.bye >= 3.4)) { const s = c.s, y = World.H(s.x, s.z), a = .85 + .15 * Math.sin(t * 1.7); R.part(s.x, y + 24, s.z, 1.15, 1, .60, .16, .34 * a, 0, 48, 0, 1); R.part(s.x, y + 24, s.z, .42, 1, .76, .34, .62 * a, 0, 48, 0, 1); R.part(s.x, y + 24, s.z, .13, 1, .96, .82, .95, 0, 48, 0, 1); for (let i = 0; i < 6; i++) { const u = (t * .16 + i / 6) % 1, b = t * .7 + i * 1.05; R.part(s.x + Math.cos(b) * .75, y + .4 + u * 7, s.z + Math.sin(b) * .75, .07, 1, .9, .6, .8 * Math.sin(u * Math.PI), 0, 0, 0, 0); } R.light(s.x, y + 2.2, s.z, 7.5, 1.5, .95, .30); } } }); }

// ---- present bombs where the tar bombs were: small wrapped boxes that stick, tick and go off
kTarMesh = () => giftMesh(.115, .095, .115, 2);

// ---- footprints: your boots and your squad's press the snow in as you walk, and it slowly fills up again behind you
const FTP = { L: [], w: new Map(), LIFE: 26, step(id, x, y, z, yaw, dt) { const W = World, q = this.w.get(id); if (!q) { this.w.set(id, { x, z, s: 1 }); return; } const d = hypot(x - q.x, z - q.z); if (d > 3) { q.x = x; q.z = z; return; } if (d < .74) return; const a = Math.atan2(-(x - q.x), -(z - q.z)); q.x = x; q.z = z; q.s = -q.s; const k = W.ci(x, z); if (k < 0 || W.roof[k] || W.area[k] === 16 || y > W.H(x, z, y) + .12) return; const c = Math.cos(a), n = Math.sin(a), px = x + c * q.s * .13, pz = z - n * q.s * .13; this.L.push({ x: px, z: pz, y: W.H(px, pz, y), a, t: G.t, s: q.s }); if (this.L.length > 150) this.L.shift(); } };
{ const s0 = G.start, t0 = G.tick, q0 = View.quest; G.start = function () { FTP.L = []; FTP.w.clear(); s0.call(this); };
  G.tick = function (dt) { t0.call(this, dt); const P = this.P; if (!P) return; if (P.gnd && !P.dead) FTP.step('me', P.x, P.y, P.z, P.yaw, dt); for (const q of Net.others()) if (!q.dead && !q.down) FTP.step(q.id, q.x, q.y, q.z, q.yaw, dt); const L = FTP.L; while (L.length && this.t - L[0].t > FTP.LIFE) L.shift(); };
  View.quest = function (dt, t) { q0.call(this, dt, t); if (G.mode === 'menu') return; const R = this.R, e = this.cam.eye; for (const f of FTP.L) { if (hypot(f.x - e[0], f.z - e[2]) > 22) continue; const g = G.t - f.t, k = Math.min(1, (FTP.LIFE - g) / (FTP.LIFE * .7)), c = -Math.sin(f.a), n = -Math.cos(f.a); if (k <= 0) continue; for (const [u, s] of [[.075, .092], [.0, .078], [-.10, .072]]) R.part(f.x + c * u, f.y + .012, f.z + n * u, s, .055, .075, .12, .80 * k, 0, 0, 0, 4); } }; }
if (typeof Save !== 'undefined') Save.add('lying', () => { const L = Object.keys(G.P.prP || {}).filter(k => G.P.prP[k]); return L.length ? L : undefined; }, v => { G.P.prP = {}; for (const k of Save.list(v)) if (Save.has(SOUPS, k)) G.P.prP[k] = 1; }, 1); // which machines paid you for lying down
