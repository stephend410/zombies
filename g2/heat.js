// The two last fights are a fight: with the Cartel Leader in the Lair and with the officer in the vault the dead keep coming the whole time. His men, jaguars in packs, and the burning squad:
// dead police on fire, quicker and tougher, too hot to stand next to. More of everything with every stage of the fight and with every player. The host sends them; who burns is read from a body's own number, so every screen agrees.
const HEAT = { K: 11, AT: 4, t: 0, jag: 22, am: 60, n: 0,
  // his men at once, the share that burns, jaguars to a pack and seconds between packs, by stage
  MEN: [6, 8, 9, 11], VMEN: [6, 9, 11], FIRE: [.14, .22, .30, .38], CATS: [1, 2, 2, 3], GAP: [30, 26, 23, 20],
  lair() { return EG.s === 8 && EG.t > EGP.lift.open && !!EG.b; }, vault() { return typeof VLT !== 'undefined' && VLT.here() && SD.s === 7 && !!VLT.b && VLT.b.s > 0; }, on() { return !G.over && (this.lair() || this.vault()); },
  ph() { return this.vault() ? clamp(VLT.b.ph + (VLT.b.ph > 0 ? 1 : 0), 0, 3) : EG.b ? clamp(EG.b.ph, 0, 3) : 0; }, np() { return 1 + Net.count(); },
  hot(z) { return z.id !== undefined && z.id % 1296 % this.K === this.AT && !z.eb && !z.bro && !z.dog && !z.enf && !z.b && (EG.s === 8 || typeof VLT !== 'undefined' && VLT.here()); },
  most(base) { return Math.min(G.capFor(this.np(), G.round) - 2, base + (this.np() - 1) * 3); },
  spotIn(T, r) { for (let g = 0; g < 40; g++) { const x = rnd(-12, 12), z = rnd(54.5, 68.5); if (World.walk(x, z) && World.free(x, z, 0, .5) && T.every(q => hypot(q.x - x, q.z - z) > r)) return [x, z]; } return null; },
  host(dt) { if (!this.on()) { this.t = 0; this.jag = 20; this.am = 55; return; } this.t += dt; const p = this.ph(), T = G.targets().filter(q => !q.px && egLair(q.x, q.z)); if (!T.length) return;
    if (this.t > this.jag && typeof JAG !== 'undefined') { let c = 0; const m = this.CATS[p] + (T.length > 2 ? 1 : 0), have = G.zs.filter(z => z.dog).length; for (let i = have; i < m + 1 && c < m; i++) { const s = this.spotIn(T, 6.5); if (!s) break; const q = pick(T), z = JAG.mk(s[0], s[1], 0, Math.atan2(-(q.x - s[0]), -(q.z - s[1]))); z.tg = q.id; G.zs.push(z); Snd.play('jagroar', s[0], s[1]); c++; } this.jag = this.t + this.GAP[p] * rnd(.85, 1.15); }
    // the more there are to shoot, the more there is to shoot with
    if (this.t > this.am) { this.am = this.t + 62 - p * 6; const s = this.spotIn(T, 3); if (s) G.mkDrop('ammo', s[0], s[1]); } },
  // every device, for its own player: too hot to stand next to
  tick(dt) { const P = G.P; if (!P || !(EG.s === 8 || typeof VLT !== 'undefined' && VLT.here())) return; for (const z of G.zs) if (this.hot(z) && z.st) { const d = hypot(z.x - P.x, z.z - P.z); if (d < 1.9 && !P.down && !P.dead && !(P.inv > 0) && Math.abs(z.y - P.y) < 1.5) { z.htT = (z.htT || 0) - dt; if (z.htT <= 0) { z.htT = .5; G.hurt(7, z.x, z.z, undefined, 1); } } if (Math.random() < dt * 26) G.parts.push({ k: 0, x: z.x + rnd(-.24, .24), y: z.y + rnd(.35, 1.75), z: z.z + rnd(-.24, .24), s: rnd(.07, .15), gs: -.06, c: [1, rnd(.34, .6), .08], a: .9, t: 0, l: rnd(.25, .5), vx: 0, vy: rnd(.9, 1.9), vz: 0, g: -1 }); } },
};
{ const mk0 = EG.mk, t0 = G.tick, h0 = G.hostTick, z0 = View.zombie, i0 = ZD.tint, pol = SQD.is; EGF.men = HEAT.MEN; VK.men = HEAT.VMEN;
  EG.mk = function (x, z, sh) { if (sh || !HEAT.on()) { while (G.zid % 1296 % HEAT.K === HEAT.AT && EG.s === 8) G.zid++; return mk0.call(this, x, z, sh); } const f = Math.random() < HEAT.FIRE[HEAT.ph()] && G.zs.filter(q => HEAT.hot(q)).length < 3 + HEAT.np(); while ((G.zid % 1296 % HEAT.K === HEAT.AT) !== f || G.zid % 1296 === EGID) G.zid++; mk0.call(this, x, z, sh); const q = G.zs[G.zs.length - 1]; if (!q || q.eb) return; const p = HEAT.ph(); q.spd = Math.max(q.spd, f ? rnd(3.9, 4.4) + p * .12 : rnd(2.2, 3.1) + p * .25); q.run = 1; if (f) { q.hp *= 1.7; q.mhp = q.hp; } };
  SQD.is = function (z) { if (HEAT.hot(z)) return z.pol = 1; return pol.call(this, z); };
  ZD.tint = function (z, fl) { return HEAT.hot(z) ? [1.5, .62, .26, 0] : i0.call(this, z, fl); };
  View.zombie = function (z, t, corpse) { z0.call(this, z, t, corpse); if (!corpse && z.st && HEAT.hot(z)) { const e = this.cam.eye, d = hypot(z.x - e[0], z.z - e[2]); if (d < 22) this.R.light(z.x, z.y + 1.2, z.z, 4.5, 2.1 + .5 * Math.sin(t * 23 + z.id), .72, .12); this.R.part(z.x, z.y + 1.05, z.z, 1.05, 1, .42, .10, .20, 0, 0, 0, 0); } };
  Object.assign(G, { hostTick(dt) { h0.call(this, dt); HEAT.host(dt); }, tick(dt) { t0.call(this, dt); HEAT.tick(dt); } }); }
