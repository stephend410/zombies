// The Challenge Box: pay for a challenge, finish it, come back for the prize. Every prize raises the box a level.
SPOTS.push({ k: 'chal', x: -15.6, z: 27.85, f: 's' }, { k: 'chal', x: 17.2, z: 9.8, f: 'w' }, { k: 'chal', x: -5.6, z: -41.2, f: 's' });
const CHCOST = [500, 1000, 1500, 2500, 4000], CHPRIZE = ['A random perk', 'A box gun, already upgraded', 'A free weapon upgrade', 'The Macaw, the wonder weapon', 'Every perk and 5,000 points'];
const CHALS = { // n: how many at box level L (1 to 5)
  zone: { t: 'Hold the ground', n: L => 8 + 4 * L, d: q => 'Get ' + q.n + ' kills while you stand in ' + AREAS[q.a].replace(/^The /, 'the ') },
  heads: { t: 'Headshots only', n: L => 4 + 2 * L, d: q => 'Get ' + q.n + ' headshot kills in a row. Any other kill starts it over' },
  knife: { t: 'Up close', n: L => 3 + 2 * L, d: q => 'Get ' + q.n + ' knife kills' },
  clean: { t: 'Not a scratch', n: L => 8 + 4 * L, d: q => 'Get ' + q.n + ' kills without being hit. A hit starts it over' },
  low: { t: 'Stay low', n: L => 6 + 3 * L, d: q => 'Get ' + q.n + ' kills while crouched or sliding' },
  boards: { t: 'Lock it down', n: L => 8 + 4 * L, d: q => 'Nail ' + q.n + ' boards back on the windows' },
  rush: { t: 'Hurry up', n: L => 5 + 2 * L, s: 40, d: q => 'Get ' + q.n + ' kills in ' + q.s + ' seconds. Run out of time and it starts over' },
  limbs: { t: 'Take them apart', n: L => 3 + 2 * L, d: q => 'Shoot off ' + q.n + ' arms or legs' },
};
{ const s0 = G.start, k0 = G.onKill, h0 = G.hurt, l0 = G.loseArm, c0 = G.crawl, q0 = G.questTick; Object.assign(G, {
  start() { s0.call(this); this.chal = { lv: 1, on: null, won: 0, pick: this.chalDeal(1) }; },
  chalDeal(lv) { const L = Object.keys(CHALS), out = []; while (out.length < 3) { const id = L.splice(Math.random() * L.length | 0, 1)[0], q = { id, n: CHALS[id].n(lv), have: 0 }; if (id === 'zone') { const A = [...World.open].filter(a => a !== 7 || World.open.size > 6); q.a = pick(A.length ? A : [0]); } if (CHALS[id].s) q.s = CHALS[id].s; out.push(q); } return out; },
  areaNow() { const P = this.P, n = World.node(P.x, P.z, P.y), k = World.ci(P.x, P.z); return n >= World.N || World.kind[k] === 2 ? 9 : World.area[k]; },
  openChal() { const c = this.chal; if (c.on && c.on.done) { this.chalPrize(); return; } if (!c.on) for (const q of c.pick) if (q.id === 'zone' && !World.open.has(q.a)) q.a = 0; this.mode = 'pause'; UI.open('chal'); if (document.exitPointerLock) document.exitPointerLock(); Snd.play('part'); },
  chalTake(i) { const c = this.chal, q = c.pick[i]; if (!q || c.on) return; if (!this.spend(CHCOST[c.lv - 1])) { UI.toast('You need ' + this.price(CHCOST[c.lv - 1]).toLocaleString('en-US') + ' points'); return; } c.on = { ...q, have: 0, left: q.s || 0 }; this.resume(); this.msg = { a: CHALS[q.id].t, b: CHALS[q.id].d(q), t: 4.2 }; Snd.play('fuse'); },
  chalAdd(n = 1) { const q = this.chal && this.chal.on; if (!q || q.done) return; q.have = Math.min(q.n, q.have + n); q.fl = 1; if (q.have >= q.n) { q.done = 1; this.msg = { a: 'Challenge complete', b: 'Go to a Challenge Box for your prize: ' + CHPRIZE[this.chal.lv - 1].toLowerCase(), t: 4.5 }; Snd.play('prize'); } else Snd.play('fuse'); },
  chalFail(why) { const q = this.chal && this.chal.on; if (!q || q.done || !q.have) return; q.have = 0; q.fl = -1; if (q.s) q.left = q.s; Snd.play('no'); UI.toast(why); },
  chalPrize() {
    const c = this.chal, P = this.P, lv = c.lv, rest = Object.keys(SOUPS).filter(k => !P.soups[k]), macaw = () => { const w = P.guns.find(w => w.id === 'macaw'); if (!w) { this.give('macaw', 0); return 'The Macaw is yours'; } if (w.up < this.maxUp(w)) { w.up++; w.mag = this.magOf(w); w.res = this.resOf(w); return 'Your ' + this.nameOf(w) + ' is ready'; } this.pay0(5000); return '5,000 points'; }; let b = '';
    if (lv === 1) { if (rest.length) { const id = pick(rest); this.soup(id); b = SOUPS[id].name + '. ' + SOUPS[id].desc; } else { this.pay0(2500); b = '2,500 points, since you have every perk'; } }
    if (lv === 2) { const id = pick(Object.keys(GUNS).filter(k => GUNS[k].box && k !== 'macaw' && !P.guns.some(w => w.id === k))); this.give(id, 1); b = this.nameOf(P.guns[P.cur]); }
    if (lv === 3) { const w = [P.guns[P.cur], ...P.guns].find(w => w.up < this.maxUp(w)); if (w) { w.up++; w.mag = this.magOf(w); w.res = this.resOf(w); b = this.nameOf(w) + ', upgraded for free'; } else { this.pay0(5000); b = '5,000 points, since your guns are already upgraded'; } }
    if (lv === 4) b = macaw(); if (lv === 5) { for (const id of rest) this.soup(id); this.pay0(5000); b = 'Every perk and 5,000 points'; }
    c.on = null; c.won++; c.lv = Math.min(5, lv + 1); c.pick = this.chalDeal(c.lv); this.msg = { a: lv < 5 ? 'Challenge Box level ' + c.lv : 'Prize claimed', b, t: 5 }; Snd.play('prize'); const s = this.prompt && this.prompt.s; if (s) { const y = World.H(s.x, s.z) + 1.2; this.lights.push({ x: s.x, y: y + .5, z: s.z, r: 9, c: [4, 1.2, .5], t: 0, l: .7 }); for (let k = 0; k < 40; k++) this.parts.push({ k: 5, x: s.x, y, z: s.z, s: .05, c: pick([[1, .3, .15], [1, .75, .25], [1, .95, .8]]), a: 1, t: 0, l: rnd(.8, 1.8), vx: rnd(-3, 3), vy: rnd(1, 5), vz: rnd(-3, 3), g: 5, r: rnd(TAU), dr: 1 }); }
  },
  onKill(z, by, o) { k0.call(this, z, by, o); const q = this.chal && this.chal.on; if (!q || q.done || by !== Net.me) return; const P = this.P;
    if (q.id === 'zone' && this.areaNow() === q.a) this.chalAdd(); if (q.id === 'heads') o.head ? this.chalAdd() : this.chalFail('Not a headshot. Start again'); if (q.id === 'knife' && o.k === 'fist') this.chalAdd(); if (q.id === 'clean' || q.id === 'rush') this.chalAdd(); if (q.id === 'low' && (P.crouch || P.sl > 0 || P.cr > .5)) this.chalAdd(); },
  hurt(...a) { const P = this.P, h = P.hp, s = P.shield && P.shield.hp; h0.apply(this, a); const q = this.chal && this.chal.on; if (q && q.id === 'clean' && P.hp < h) this.chalFail('You were hit. Start again'); void s; },
  chalLimb() { const q = this.chal && this.chal.on; if (q && q.id === 'limbs') this.chalAdd(); },
  loseArm(z, s, D) { const a = z.arm; l0.call(this, z, s, D); if (z.arm !== a && z.shot > this.t - 1.2) this.chalLimb(); },
  crawl(z) { const a = z.crawl; c0.call(this, z); if (!a && z.crawl && z.shot > this.t - 1.2) this.chalLimb(); },
  questTick(dt) { q0.call(this, dt); const q = this.chal && this.chal.on; if (q) { q.fl = damp(q.fl || 0, 0, 4, dt); if (q.s && !q.done && q.have > 0) { q.left -= dt; if (q.left <= 0) { this.chalFail('Time is up. Start again'); q.left = q.s; } } } },
  chalNear() { const c = this.chal, q = c.on; if (q && q.done) return { txt: 'Take your prize', sub: CHPRIZE[c.lv - 1], free: 1, chal: 1 }; if (q) return { txt: CHALS[q.id].t + ': ' + q.have + ' of ' + q.n, sub: 'Prize: ' + CHPRIZE[c.lv - 1].toLowerCase(), done: 1 }; return { txt: 'Challenge Box, level ' + c.lv, sub: 'Pay for a challenge. Prize: ' + CHPRIZE[c.lv - 1].toLowerCase(), free: 1, chal: 1 }; },
}); }
// the box itself: a red strongbox on legs, a bell on top, five lamps for its level
function makeChal() {
  const m = new Mesh(), K = [.10, .10, .11], RD = [.42, .045, .035], ST = [.36, .36, .38], BR = [.56, .40, .16], G1 = [1, .16, .08];
  m.box(0, .08, 0, 1.70, .16, .86, K, MAT.metal, .02); for (const s of [-1, 1]) { m.box(s * .74, .30, 0, .12, .50, .74, K, MAT.metal, .02); m.box(s * .86, .92, 0, .05, .80, .70, ST, MAT.metal, .012); for (const y of [.62, .92, 1.22]) for (const z of [-.26, .26]) m.ball(s * .888, y, z, .022, BR, MAT.metal, 7); m.cyl(s * .92, .95, -.05, .035, .30, BR, MAT.metal, 'z', 10); }
  m.box(0, .92, 0, 1.64, .84, .74, RD, MAT.metal, .04); for (const x of [-.55, 0, .55]) m.box(x, .92, -.375, .05, .80, .02, K, MAT.metal, .004); m.box(0, .60, -.382, 1.60, .05, .02, BR, MAT.metal, .006); m.box(0, 1.24, -.382, 1.60, .05, .02, BR, MAT.metal, .006); m.box(0, 1.37, .02, 1.72, .07, .82, K, MAT.metal, .02);
  m.box(-.275, .92, -.380, .42, .40, .02, [.05, .02, .02], MAT.gloss, .004); m.cyl(-.275, .92, -.394, .15, .012, G1, 0, 'z', 26, .8); m.cyl(-.275, .92, -.402, .11, .012, [.05, .02, .02], 0, 'z', 26); m.cyl(-.275, .92, -.410, .05, .012, G1, 0, 'z', 18, .9); for (const [x, y, w, h] of [[-.275, 1.09, .02, .10], [-.275, .75, .02, .10], [-.105, .92, .10, .02], [-.445, .92, .10, .02]]) m.box(x, y, -.394, w, h, .012, G1, 0, 0, .8);
  m.box(.275, 1.03, -.392, .22, .10, .03, BR, MAT.metal, .01); m.box(.275, 1.03, -.410, .10, .016, .01, [.01, .01, .01], 0); m.box(.275, .80, -.40, .26, .14, .05, K, MAT.metal, .012); m.box(.275, .815, -.425, .20, .07, .012, [.02, .02, .02], 0);
  m.lathe(0, 1.41, .05, [[.10, 0], [.12, .02], [.04, .05], [.04, .09], [.21, .10], [.20, .17], [.14, .25], [.05, .30], [0, .305]], 24, BR, MAT.metal); m.ball(0, 1.74, .05, .035, BR, MAT.metal, 10); m.rod([.20, 1.44, .05], [.30, 1.62, -.02], .014, ST, MAT.metal, 7); m.ball(.30, 1.63, -.02, .035, ST, MAT.metal, 9);
  for (const s of [-1, 1]) m.rod([s * .80, 1.38, .30], [s * .80, 2.62, .30], .032, K, MAT.metal, 8); signBoard(m, 'chal', 0, 2.38, .24, 0, 1.95, .51, .22); for (let k = 0; k < 5; k++) m.cyl(-.48 + k * .24, 1.98, .27, .066, .05, K, MAT.metal, 'z', 14); m.box(0, 1.98, .32, 1.62, .18, .04, K, MAT.metal, .01); return m;
}
const makePip = () => { const m = new Mesh(); m.cyl(0, 0, 0, .046, .05, [1, .62, .16], 0, 'z', 14, .9); return m; };
