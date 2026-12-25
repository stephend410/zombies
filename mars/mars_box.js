// The Supply Box on Mars holds every weapon from every map. Things that are built, earned or fought for at home just come out of it, and Weapon Upgrade takes each of them to its last level with no challenge first.
for (const k in KSTEP) delete KSTEP[k]; // no bow challenges
// the Strangler Bow is out of the game (it goes off the list once everything is loaded, below)
GUNS.cane = { name: 'Candy Cane', up: 'Candy Cane', cls: 'throw', kd: 'cane', mag: 1, res: 0, dmg: 0, rpm: 60, sp: 1, rec: 1, rl: 1, zoom: 1, mv: 1, s: [1, 1, 1] };
// w: wonder weapons (about one spin in five gives one, and never more than nine spins without), g: everything else
const MBOX = { out: ['rivet', 'hustle', 'berim'], one: .15, most: 9,
  won: id => !!GUNS[id] && !!(GUNS[id].wonder || GUNS[id].bow || id === 'foghorn' || id === 'sussurro'),
  all() { return Object.keys(GUNS).filter(k => !this.out.includes(k)); },
  has(id) { const P = G.P, k = GUNS[id].kd; return id === 'reaper' ? !!P.bird : id === 'cane' ? !!P.cane : k ? P.boomK === k && P.boomN >= 3 : P.guns.some(w => w.id === id); },
  pick() { const P = G.P, A = this.all().filter(k => !this.has(k)), W = A.filter(k => this.won(k)), O = A.filter(k => !this.won(k)); P.noW = (P.noW || 0) + 1; const w = W.length && (!O.length || P.luck || P.noW > this.most || Math.random() < this.one); if (w) P.noW = 0; return pick(w ? W : O); } };
{ const gv0 = G.give, kd0 = G.knifeDmg, nr0 = G.near, mk0 = makeGun, gl0 = View.gunLook, l0 = View.load, t0 = G.tick;
  Object.assign(G, {
    spinBox(c) { const P = this.P; c.n++; c.t = 0; c.mine = 1; c.by = ''; if (c.n >= c.max && !P.luck) { c.id = 'bye'; this.pay0(950); } else { c.id = MBOX.pick(); P.luck = 0; P.gum.luck = 0; } Net.ev('spin', c.id); Snd.play('crate', c.s.x, c.s.z); Snd.play('boxtune', c.s.x, c.s.z); },
    give(id, up) { if (id !== 'cane') { gv0.call(this, id, up); return; } const k = UI.key('melee'); this.P.cane = 1; Snd.play('prize'); this.msg = { a: 'Candy Cane', b: (k ? k + ' stabs with it. ' : '') + 'It takes your knife\u2019s place and hits twice as hard', t: 4.5 }; },
    near() { const n = nr0.call(this); if (n && n.take && n.c) { if (n.c.id === 'reaper') n.sub = 'It fights beside you. You keep your guns'; else if (n.c.id === 'cane') n.sub = 'Takes your knife\u2019s place. You keep your guns'; } return n; },
    knifeDmg(...a) { return kd0.apply(this, a) * (this.P.cane ? 2 : 1); },
    tick(dt) { t0.call(this, dt); if (View.caneM) View.knife = this.P && this.P.cane && this.mode !== 'menu' ? View.caneM : View.knifeM; },
  });
  // what stands over the box while it spins: a white cockatoo, and the cane
  makeGun = function (id, kit) { if (id !== 'reaper' && id !== 'cane') return mk0.apply(this, arguments); const m = new Mesh(); if (id === 'cane') m.add(makeCane(), M.trs(M.id(), 0, 0, .1, 0, 0, 0, 1.3)); else { const [b, cr, aR, hR, aL, hL] = makeCockatoo(), L = (q, ...t) => M.mul(M.id(), q, M.trs(M.id(), ...t)), I = M.trs(M.id(), 0, .05, 0, 0, .25, 0, .72); m.add(b, I); m.add(cr, L(I, 0, .112, -.262, 0, -1.1, 0)); for (const k of [1, -1]) { const S = L(I, k * .050, .034, -.045, k * .1, -.05, k * .5); m.add(k > 0 ? aR : aL, S); m.add(k > 0 ? hR : hL, L(S, k * .350, 0, 0, k * -.1, 0, k * .12)); } } return RAWG({ m, mag: new Mesh(), slide: new Mesh(), sight: .1, mz: [0, 0, -.3], lh: null, rh: [0, 0, 0] }); };
  View.load = function* (...a) { yield* l0.apply(this, a); this.knifeM = this.knife; this.caneM = this.R.mesh(makeCane()); Object.defineProperty(GUNS, 'berim', { enumerable: false }); };
  // wonder weapons keep their own paint when they are upgraded: only a light runs through them, in their own color. Everything else turns to meteor rock (mars_skin.js)
  const OWN = { macaw: [[.40, .10, .03], [.06, .22, .60], [.58, .24, .04]], foghorn: [[.36, .22, .05], [.10, .30, .46], [.50, .12, .24]], volt: [[.08, .24, .50], [.20, .18, .50], [.30, .12, .46]], pipa: [[.42, .16, .06], [.10, .34, .40], [.48, .10, .30]], rojao: [[.50, .20, .04], [.44, .08, .30], [.12, .28, .48]], sussurro: [[.10, .36, .12], [.34, .34, .06], [.12, .44, .30]] }; MBOX.OWN = OWN;
  View.gunLook = function (w, m) { const c = w && w.up && (OWN[w.id] || (GUNS[w.id] && GUNS[w.id].bow && OWN.volt)); if (!c) return gl0.call(this, w, m); const i = clamp(w.up | 0, 1, 3); return (this.ownL ||= {})[w.id + i] ||= { tint: [...c[i - 1], -i] }; };
  if (typeof Save !== 'undefined') Save.add('mcane', () => G.P.cane ? 1 : undefined, v => { G.P.cane = v ? 1 : 0; }, 1);
}
