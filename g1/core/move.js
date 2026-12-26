// CORE. Everything that moves you or turns you, in one place. One copy for every map: read all of it before you change it, change it in place, never put a layer on top (FUNDAMENTALS.md).
// The rules it is built on:
//   1. Only your own hands move you. With nothing pushed you stand still: no wall, no railing, no slope and no number from a sleeping controller takes you anywhere. Only a zombie or a friend standing in you eases you out.
//   2. A light touch is a slow walk. With a controller you run because you clicked for it, until you click again or stop pushing forward: nothing else starts a run. On keys and with a finger, pushing all the way forward runs too.
//   3. Walls take speed away and never give any. Nothing small stops you.
//   4. It feels the same at 20 pictures a second as at 120.
// What a map may do: hold you still for a moment by emptying In.mx, In.my, In.d and In.p around playerTick; slow you down with P.drag (a factor, for this picture only); set G.grav; throw you by adding to P.vx, P.vz once; wrap World.push for walls of its own. It never writes its own walking
const LEGS = {
  walk: 4.7, run: 7.2, crouch: 2.6, crawl: 1.15, down: 1.1, back: .88, ads: .62, shield: .8, // metres a second
  quick: 15, air: 2.8, jump: 5.3, slide: 10.6, slideT: .85, // quick: how fast your speed follows your hands. You are at two thirds of it after 1/15 s, and stopped as quickly
  body: .30, on: .45, // how far forward the stick has to be to run
};
Object.assign(G, {
  grav: 14.5,
  playerTick(dt) {
    const P = this.P, d = In.d, p = In.p; P.inv = Math.max(0, P.inv - dt); P.hurtT += dt; for (const q of P.dirs) q.t -= dt; P.dirs = P.dirs.filter(q => q.t > 0); P.hit = Math.max(0, P.hit - dt * 5); P.hitHead = Math.max(0, P.hitHead - dt * 5); P.gumCd -= dt; P.fireT += dt; P.bub = Math.max(0, P.bub - dt);
    LIE.tick(P, dt);
    if (P.dead) { this.look(dt, .5); return; } if (P.down) { if (P.auto > 0) { P.auto -= dt; if (P.auto <= 0) this.getUp(); } else if (P.sec && !Net.count()) { P.sec = 0; P.auto = 3; } /* everybody left while you were down: Self Revive gets you up after all */ else { if (P.revT && P.revT <= this.t) P.rev = P.revT = 0; P.bleed -= dt * (P.rev > 0 ? 0 : 1); if (P.bleed <= 0) { P.dead = true; this.stats.deaths++; Net.ev('dead'); } } }
    if (!P.down && P.hp < this.maxHp() && P.hurtT > 4) P.hp = Math.min(this.maxHp(), P.hp + dt * 60);
    if (P.hp < 50 && P.hp > 0) { P.hb = (P.hb || 0) - dt; if (P.hb < 0) { P.hb = .85; Snd.play('heart'); } }
    const w = P.guns[P.cur], g = this.gs(w); const aim = !!d.aim && !P.shU && !(P.ml > 0) && !(P.sw > 0) && !(P.nadeT > 0) && !P.kiln && !P.down; if (aim && !P.wasAim) this.snap(); P.wasAim = aim; P.ads = clamp(P.ads + (aim ? dt : -dt) * 6.5, 0, P.rl > 0 ? Math.max(.55, P.ads - dt * 6.5) : 1); this.look(dt, lerp(1, Cfg.ads * lerp(1, g.zoom, .6), P.ads));
    if (P.vlt) { this.vaultTick(dt); P.eye = damp(P.eye, 1.40, 12, dt); P.cr = 0; }
    else { if (!(this.ownLegs && this.ownLegs(dt, g))) this.legs(dt, g); const v = hypot(P.vx, P.vz); if (P.gnd && P.sl <= 0) { this.bob += v * dt * (P.sprint ? 1.55 : 1.9); P.step += v * dt; if (P.step > (P.sprint ? 2.5 : 2)) { P.step = 0; Snd.play('step', null, null, P.sprint ? 1.6 : P.crouch ? .5 : 1); } } }
    Snd.lis = { x: P.x, z: P.z, yaw: P.yaw }; this.gunTick(dt, w, g); if (P.vlt) return; this.useTick(dt); this.unstick(dt);
  },
  // ================================ your legs ================================
  legs(dt, g) {
    const P = this.P, d = In.d, p = In.p, t = this.t, pad = In.mode === 'pad', m = hypot(In.mx, In.my), fwd = -In.my, lg = P.soups.legs ? 1.12 : 1, slip = this.has('slip'), y0 = P.y, g0 = P.gnd;
    // ---- running, sliding, crouching ----
    // the click counts in the picture it comes in, with the stick forward and no aiming. A second click stops the run. auto: a finger or a key all the way forward, with the hands free
    const auto = !pad && Cfg.autoRun, can = fwd > LEGS.on && !d.aim, ask = p.sprint || In.mode === 'keys' && d.sprint || d.sprint2, up = P.crouch || P.cr > .3, busy = d.fire || P.fireT <= .32 || P.rl > 0 || P.ml > 0 || P.nadeT > 0 || P.kiln || P.draw > 0 || P.bash > 0; P.push = fwd > .82 && !d.aim && !P.down && !busy ? (P.push || 0) + dt : 0;
    if (P.sl <= 0 && !P.down) { if (p.sprint && P.sprint && !up && In.mode !== 'keys' && !auto) P.sprint = false; else if (ask && can || auto && P.push > (up ? .14 : 0)) { P.sprint = true; P.crouch = false; } }
    if (In.mode === 'keys' && !d.sprint && !auto || fwd < LEGS.on || P.down || P.ads > .3 || P.crouch || auto && P.rl > 0 && !d.sprint) P.sprint = false; if (P.sprint) P.runT = t;
    // the slide button: moving at all, you slide, the way you go, out of a walk, a run, a crouch or a crawl, aiming too. Standing still you crouch, and held you lie down. A press counts for a fifth of a second; in the air it waits for the ground
    const mv = !P.down && this.moving(); if (p.slide && !P.down) { P.slT = t + .2; if (P.sl <= 0) { if (!P.gnd && mv) P.sl = -1; else if (!mv) P.crouch = !P.crouch; } } if (P.slT > t && P.gnd && P.sl <= 0 && mv) { P.slT = 0; P.crouch = false; P.sl = 1; this.slideGo(lg, slip); }
    if (P.sl > 0) { P.sl -= dt / ((slip ? 1.5 : LEGS.slideT) * (P.soups.legs ? 1.25 : 1)); if (P.sl <= 0) { P.sl = 0; P.crouch = !!d.slide && m < .1; if (P.ran && can && !d.fire) P.sprint = true; } /* on your feet again, and running if you still push and ran before */
      if (slip) for (const z of this.zs) if (hypot(z.x - P.x, z.z - P.z) < 1.5 && z.st !== 3) { this.knock(z, P.vx * .9, P.vz * .9, 1.5); this.hurtZ(z, 60, { k: 'slide' }); } if (Math.random() < .7) this.dust(P.x, P.y, P.z, .5); }
    if (P.sprint) P.crouch = false; if (P.sprint && P.cr > .5) P.cr = damp(P.cr, 0, 9, dt); P.cr = damp(P.cr, P.down ? 1.6 : P.sl > 0 ? 1.25 : P.crouch ? 1 : 0, 13, dt);
    // ---- how fast, and where to ----
    let sp = P.down ? LEGS.down : P.sprint ? LEGS.run * lg : P.prone ? LEGS.crawl : (P.crouch ? LEGS.crouch : LEGS.walk * (P.soups.legs ? 1.06 : 1)) * lerp(1, LEGS.ads, P.ads); sp *= g.mv * (P.shU ? LEGS.shield : 1) * (P.drag ?? 1) * (In.my > .2 ? LEGS.back : 1); P.drag = undefined;
    const c = Math.cos(P.yaw), s = Math.sin(P.yaw), wx = In.mx * c + In.my * s, wz = -In.mx * s + In.my * c; // how far you push is how fast you go, running too
    if (P.sl > 0) { P.slA = Math.min(1, P.slA + dt / .13); const v = lerp(P.slU, lerp(P.slE, P.slV, smooth(0, .8, P.sl)), smooth(0, 1, P.slA)), l = hypot(P.vx, P.vz) || 1; P.vx = damp(P.vx / l * v, P.vx / l * v + wx * 2, 3, dt); P.vz = damp(P.vz / l * v, P.vz / l * v + wz * 2, 3, dt); }
    else { const k = P.gnd ? LEGS.quick : LEGS.air; P.vx = damp(P.vx, wx * sp, k, dt); P.vz = damp(P.vz, wz * sp, k, dt); if (P.gnd && !m && hypot(P.vx, P.vz) < .05) P.vx = P.vz = 0; }
    // ---- up and down ----
    if (p.jump && !P.down) { if (P.gnd) { P.vy = LEGS.jump - this.grav / 120; P.gnd = false; if (P.sl > 0) { P.vx *= 1.08; P.vz *= 1.08; P.sl = 0; if (P.ran && can) P.sprint = true; } P.crouch = false; Snd.play('jump'); if (this.vault()) return; } P.jT = t + .5; } else if (P.jT > t && !P.gnd && !P.down && (d.jump || P.vy > 0) && this.vault()) { P.jT = 0; return; }
    { const v = P.vy; P.vy -= (this.has('moon') ? 4.4 : this.grav) * dt; P.y += (v + P.vy) / 2 * dt; const c = World.ceil(P.x, P.z, P.y) - 1.74; if (P.y > c && P.vy > 0) { P.y = Math.max(c, World.H(P.x, P.z, P.y)); P.vy = 0; } }
    { const x = P.x, z = P.z; this.go(dt, P.vx, P.vz, wx, wz, m > 0); this.lean(dt, x, z, slip); }
    // ---- the floor ----
    const gr = World.H(P.x, P.z, P.y), h = Math.max(gr, World.tops(P.x, P.z, P.y, .14)); P.perch = h > gr + .3;
    if (P.y <= h || P.gnd && P.y < h + .35) { if (!P.gnd) { const v = -P.vy; Snd.play('land'); this.kick[1] -= Math.min(.07, v * .008); View.land = Math.min(.16, v * .020); if (this.has('hop') && v > 3) this.boom(P.x, h + .3, P.z, 5, 260 + this.round * 60, 1); if (P.sl === -1) { P.sl = 0; if (mv) { P.sl = 1; this.slideGo(lg, slip); } } } P.y = h; P.vy = 0; P.gnd = true; } else P.gnd = false;
    if (P.gnd && (Cfg.vaults || 0) < 4 && !P.prone) { this.vh = (this.vh || 0) - dt; if (this.vh < 0) { this.vh = .15; this.canV = !!this.vaultTo(); } } else this.canV = false;
    // ---- your eyes: a step up is a step and not a jump cut, they follow the feet a tenth of a second later ----
    { const e = P.y - y0; P.stp = damp(P.stp || 0, 0, 12, dt); if (g0 && P.gnd && Math.abs(e) < .8) { const o = Math.abs(e) - 4.5 * dt; if (o > 0) P.stp = clamp(P.stp - Math.sign(e) * o, -.6, .6); } if (Math.abs(P.stp) < .002) P.stp = 0; if (P.eye !== P.eyeW) P.eyeB = P.eye; /* a map put them somewhere */ P.eyeB = damp(P.eyeB, 1.62 - P.cr * .62, 16, dt); P.eye = P.eyeW = LIE.eye(P, P.eyeB, dt); }
  },
  // where the walls let you. In steps of no more than 16 centimetres, so a slow picture never carries you through anything or round a corner you didn't take
  go(dt, vx, vz, wx, wz, by) {
    const P = this.P, D = hypot(vx, vz) * dt; if (!by && D < 1e-4 && P.gnd) { // standing still is standing still. Only something that has really moved into you moves you, and gently
      P.vx = P.vz = 0; const o = { x: P.x, z: P.z }; World.push(o, LEGS.body, P.y, P); const e = hypot(o.x - P.x, o.z - P.z); if (e > .06) { const k = Math.min(1, 3 * dt / e); P.x += (o.x - P.x) * k; P.z += (o.z - P.z) * k; } return; }
    const n = clamp(Math.ceil(D / .16), 1, 5), h = dt / n; for (let i = 0; i < n; i++) {
      const sx = vx * h, sz = vz * h, o = { x: P.x + sx, z: P.z + sz }; World.push(o, LEGS.body, P.y, P); let ax = o.x - P.x, az = o.z - P.z; const c = hypot(ax - sx, az - sz);
      if (c > 1e-4) { const q = hypot(sx, sz) + .08; if (c > q) { ax = sx + (ax - sx) * q / c; az = sz + (az - sz) * q / c; o.x = P.x + ax; o.z = P.z + az; } /* out of something at a walk, never in one leap */
        const a = hypot(ax, az), on = u => a > 1e-6 ? clamp((u[0] * ax + u[1] * az) / a, 0, hypot(u[0], u[1])) / a : 0, k = on([P.vx, P.vz]), j = on([vx, vz]); P.vx = ax * k; P.vz = az * k; vx = ax * j; vz = az * j; if (P.sl <= 0) this.corner(o, ax, az, wx, wz, h); } // what is left of your speed is the part of it that goes the way you really went
      P.x = o.x; P.z = o.z; }
  },
  // the edge of a doorway, a post, the corner of a crate: something in the way with room beside it, less than a shoulder away. You are handed round it at walking pace. A wall is a wall: with no room that near you stay where you are
  corner(o, ax, az, wx, wz, dt) {
    const P = this.P, l = hypot(wx, wz), W = World; if (l < .35 || P.down) { P.rs = 0; return; } const dx = wx / l, dz = wz / l; if (ax * dx + az * dz > 1.4 * dt) { P.rs = 0; return; }
    const px = -dz, pz = dx, f = P.rs || (ax * px + az * pz < 0 ? -1 : 1), ok = (x, z) => W.free(x, z, P.y, .285) && Math.abs(W.H(x, z, P.y) - P.y) < .62;
    for (let s = .06; s < .47; s += .08) for (const q of [f, -f]) { const x = o.x + px * s * q, z = o.z + pz * s * q; if (!ok(x, z) || !ok(x + dx * .30, z + dz * .30) || !ok(x + dx * .55, z + dz * .55)) continue; const m = Math.min(s, 3 * Math.min(1, l) * dt); o.x += px * q * m; o.z += pz * q * m; P.rs = q; W.push(o, LEGS.body, P.y, P); return; }
    P.rs = 0;
  },
  // everybody who stands somewhere, the hidden ones too. Not whoever is down: they stand over you
  bodies() { const P = this.P, L = P.dead || P.down ? [] : [P]; for (const q of Net.others()) if (!q.dead && !q.down) L.push(q); return L; },
  // the next step p of a big enemy b ends R short of you. If it is inside that already, it is the one who backs out. now: at once, for one that lands on you. Every boss on every map walks through this
  halt(b, p, R, now) {
    let hit = null; for (const q of this.bodies()) { if (Math.abs((q.y || 0) - b.y) > 2.2) continue; let ux = p.x - q.x, uz = p.z - q.z; const e = hypot(ux, uz); if (e >= R) continue; const vx = b.x - q.x, vz = b.z - q.z, e0 = hypot(vx, vz), w = now || e0 >= R ? R : Math.max(e, Math.min(R, e0 + .06)); if (e0 > .05 && (e < .05 || ux * vx + uz * vz < 0)) { ux = vx / e0; uz = vz / e0; } else if (e < .05) { ux = Math.sin(b.yaw || 0); uz = Math.cos(b.yaw || 0); } else { ux /= e; uz /= e; } p.x = q.x + ux * w; p.z = q.z + uz * w; hit = q; } return hit;
  },
  // bodies. Zombies and friends you are standing in ease you out, at a walk at most, and a row of them takes your speed away. x, z: where you were before this step
  lean(dt, x, z, slip) {
    const P = this.P, hx = P.x, hz = P.z, o = { x: hx, z: hz };
    for (const q of this.zs) { if (q.st === 0 || P.sl > 0 && slip) continue; const r = q.b ? .95 : .62, ex = o.x - q.x, ez = o.z - q.z, e = hypot(ex, ez); if (e < r && e > .01 && P.y < q.y + 1.6 && P.y > q.y - 1.6) { o.x += ex / e * (r - e) * .55; o.z += ez / e * (r - e) * .55; } }
    for (const q of Net.others()) { if (q.dead || q.down || P.down || Math.abs(q.y - P.y) > 1.6) continue; let ex = o.x - q.x, ez = o.z - q.z, e = hypot(ex, ez); if (e < .8) { if (e < .02) { ex = Net.isHost ? -1 : 1; ez = 0; e = 1; } const k = Math.min(.8 - Math.min(e, .8) + (e === 1 ? .1 : 0), 3 * dt); o.x += ex / e * k; o.z += ez / e * k; } }
    let a = o.x - hx, b = o.z - hz; const l = hypot(a, b), m = 1.7 * dt; if (!l) return; if (l > m) { o.x = hx + a / l * m; o.z = hz + b / l * m; } World.push(o, LEGS.body, P.y, P);
    a = o.x - hx; b = o.z - hz; if (hypot(a, b) > .02) { const v = hypot(P.vx, P.vz); P.vx = lerp(P.vx, (o.x - x) / dt, .5); P.vz = lerp(P.vz, (o.z - z) / dt, .5); const w = hypot(P.vx, P.vz); if (w > v) { P.vx *= v / w; P.vz *= v / w; } } P.x = o.x; P.z = o.z; // never faster than you were
  },
  // moving at all: the stick clearly off its middle, or your body moving
  moving() { const P = this.P; return hypot(In.mx, In.my) > .1 || hypot(P.vx, P.vz) > .6; },
  // slV how fast it gets, slE where it ends, slU where it starts, slA how far it has eased in. Out of a run it is at its top at once; out of a walk it eases in, and is slower and shorter the slower you were
  slideGo(lg, slip) {
    const P = this.P, h = hypot(P.vx, P.vz), q = h / lg; let x = P.vx, z = P.vz; if (h < 1 && hypot(In.mx, In.my) > .1) { const c = Math.cos(P.yaw), n = Math.sin(P.yaw); x = In.mx * c + In.my * n; z = -In.mx * n + In.my * c; }
    P.slV = Math.min(LEGS.slide, 4.5 + .92 * q) * lg * (slip ? 1.18 : 1); P.slE = Math.min(4.5, 2.6 + .5 * q); P.slU = Math.max(h, .8); P.slA = q > 6 ? 1 : 0; P.sl = clamp(.72 + .06 * q, 0, 1);
    const l = hypot(x, z) || 1, v = P.slA ? P.slV : P.slU; P.vx = x / l * v; P.vz = z / l * v; P.ran = P.sprint || this.t - (P.runT ?? -9) < .4; P.sprint = false; Snd.play('slide'); Feel.rum(.55, .30, 170);
  },
  // never leave a player wedged somewhere they can't walk out of. A spot right beside good ground is good enough: nobody is taken anywhere for standing close to a wall
  unstick(dt) {
    const P = this.P; if (this.ownLegs && P.hang) return; if (P.down || P.dead || P.vlt || !P.gnd) return; const up = World.node(P.x, P.z, P.y) >= World.N || P.perch; if (up || World.reach(P.x, P.z)) { P.stk = 0; if (!P.perch) P.good = [P.x, P.y, P.z]; return; }
    const q = P.good, near = q && hypot(P.x - q[0], P.z - q[2]) < .8 && Math.abs(P.y - q[1]) < .9; if (near && !(hypot(In.mx, In.my) > .3 && hypot(P.vx, P.vz) < .3)) { P.stk = 0; return; } P.stk = (P.stk || 0) + dt; if (P.stk > (near ? 1.5 : .9) && q) { [P.x, P.y, P.z] = q; P.vx = P.vz = 0; P.stk = 0; }
  },
  // ================================ over things ================================
  // jump at something low and you go over it: benches, counters, bikes, planters
  // anything up to chest height: over it when there is room behind it, up onto it when there isn't
  vaultTo() {
    const P = this.P, sp = hypot(P.vx, P.vz), f = sp > 1.2 ? Math.atan2(-P.vx, -P.vz) : P.yaw, dx = -Math.sin(f), dz = -Math.cos(f), rch = .95 + Math.min(.75, sp * .11); let best = null, bd = 9;
    for (const o of World.solids) { if (Math.abs(o.x - P.x) > 6 || Math.abs(o.z - P.z) > 6 || o.h > 1.6) continue; const top = World.H(o.x, o.z, P.y > HI - .85 ? undefined : P.y) + o.h; if (top < P.y + .25 || top > P.y + 1.52) continue; let d = 0; for (; d < rch; d += .08) if (World.oD(o, P.x + dx * d, P.z + dz * d)[0] < .30) break; if (d < rch && d < bd) { bd = d; best = [o, top, d]; } } if (!best) return null;
    let [o, top, d] = best, e = d, hi = top; for (; e < d + 3.0; e += .1) { const x = P.x + dx * e, z = P.z + dz * e, k = World.ci(x, z); if (World.solidCell(k)) { e = 99; break; } const g = World.H(x, z, P.y); if (g > P.y + 1.3) { e = 99; break; } if (World.free(x, z, g, .37) && World.reach(x, z)) break; let bad = 0; for (const q of World.solids) { if (Math.abs(x - q.x) > 6 || Math.abs(z - q.z) > 6 || World.oD(q, x, z)[0] > .3) continue; const t = World.H(q.x, q.z) + q.h; if (t > P.y + 1.52) bad = 1; else hi = Math.max(hi, t); } if (bad) { e = 99; break; } }
    let x, z, y1, on = 0; if (e < d + 3.0) { x = P.x + dx * e; z = P.z + dz * e; y1 = World.H(x, z, P.y); } else { on = 1; e = d + .55; x = P.x + dx * e; z = P.z + dz * e; if (World.oD(o, x, z)[0] > .1) return null; const p = { x, z }; World.push(p, .3, top + .02); if (hypot(p.x - x, p.z - z) > .5 || World.oD(o, p.x, p.z)[0] > .1) return null; x = p.x; z = p.z; y1 = top; hi = top; }
    if (P.y > HI - .85) { const p = { x, z }; World.push(p, .3, P.y, P); if (hypot(p.x - x, p.z - z) > .1) return null; }
    return { x0: P.x, z0: P.z, y0: P.y, x1: x, z1: z, y1, top: hi, t: 0, T: clamp(e / Math.max(5.2, sp), .26, .62), dx, dz, sp: clamp(sp, 3.5, 7.5), on };
  },
  vault() { const v = this.vaultTo(); if (!v) return false; const P = this.P; P.vlt = v; P.gnd = false; P.sl = 0; P.crouch = false; Cfg.vaults = (Cfg.vaults || 0) + 1; return true; },
  // one smooth arc: up to the top edge, across, and down without losing your speed
  vaultTick(dt) { const P = this.P, v = P.vlt; v.t += dt / v.T; const k = Math.min(1, v.t), up = Math.max(0, v.top + .06 - v.y0); P.x = lerp(v.x0, v.x1, k); P.z = lerp(v.z0, v.z1, k); P.y = v.on ? v.y0 + (v.y1 - v.y0) * smooth(0, .75, k) : v.y0 + up * smooth(0, .42, k) + (v.y1 - v.y0 - up) * smooth(.58, 1, k); P.vy = 0; if (k >= 1) { P.vlt = null; P.y = v.y1; P.gnd = true; const s = v.on ? 1.5 : v.sp; P.vx = v.dx * s; P.vz = v.dz * s; Snd.play('land', null, null, .5); View.land = .035; } },
  // ================================ your view ================================
  // the sensitivity bar: 0 is the middle, a full side is three times slower or faster. It counts for the stick, the finger and the mouse alike
  look(dt, k) {
    k *= Math.pow(3, clamp(+Cfg.sens || 0, -10, 10) / 10);
    const P = this.P; { const s = P.snp; if (s) { const k = 1 - Math.exp(-dt * 26); P.yaw += s[0] * k; P.pitch += s[1] * k; s[0] *= 1 - k; s[1] *= 1 - k; if (Math.abs(s[0]) + Math.abs(s[1]) < .002) P.snp = null; } }
    let x = In.lx, y = In.ly; const cur = (v) => Math.sign(v) * Math.pow(Math.abs(v), 1.7), ix = Cfg.invX ? -1 : 1, iy = Cfg.invY ? -1 : 1; const l = hypot(x, y); this.edge = l > .95 ? Math.min(1, (this.edge || 0) + dt * 3) : 0; let sx = (.85 + Cfg.sx * .52) * (1 + this.edge * .35), sy = (.6 + Cfg.sy * .34); let fr = 1, mgx = 0, mgy = 0; // the help only exists while you turn the view yourself: it slows you a little over a zombie and adds at most a third of your own turn, and only the way you are already turning. Hands off the stick and nothing moves the view
    if (Cfg.assist && In.mode !== 'keys' && !P.dead && l + Math.abs(In.tdx || 0) > .02) { const a = this.aimAt(.17); if (a) { const near = 1 - a.off / .17; fr = 1 - .32 * near; if (l > .02 && !P.down) { const help = (d, v) => { const own = -v * k * fr, h = clamp(d, -.05, .05) * near * 5.5; return own * h > 0 ? Math.sign(h) * Math.min(Math.abs(h), Math.abs(own) * .34) : 0; }; mgx = help(a.dyaw, cur(x) * sx * ix); mgy = help(a.dpit, cur(y) * sy * iy); } } }
    P.yaw -= (cur(x) * sx * ix * k * fr - mgx) * dt; P.pitch -= (cur(y) * sy * iy * k * fr - mgy) * dt; P.yaw -= (In.dx * .0021 * Cfg.sx / 6 + In.tdx * .0052 * Cfg.sx / 6 * fr) * k * ix; P.pitch -= (In.dy * .0021 * Cfg.sy / 6 + In.tdy * .0046 * Cfg.sy / 6 * fr) * k * iy; P.pitch = clamp(P.pitch, -1.45, 1.45);
    for (let i = 0; i < 2; i++) { const r = this.kick[i + 2]; this.kick[i + 2] = damp(r, 0, 10, dt); this.kick[i] = damp(this.kick[i], 0, 9, dt); }
  },
  // aiming down the sights leans the view a little towards a zombie you are nearly on, over a tenth of a second and never as a jump
  snap() { if (!Cfg.assist || In.mode === 'keys') return; const a = this.aimAt(.16); if (a) this.P.snp = [clamp(a.dyaw, -.10, .10), clamp(a.dpit, -.07, .07)]; },
});
// small loose things are not walls for you: anything you could kick aside, and anything lower than a step
World.kick = o => o.h <= 1.1 && (o.t === 'c' ? o.r : o.t === 's' ? 9 : Math.max(o.hx, o.hz)) <= .30 && !o.keep;
// ================================ lying down ================================
// Hold the slide button standing still: low camera, slow crawl, the gun stays up. A tap crouches; moving, the button slides. Lie down in front of a perk machine and it pays you 100 points, once for each machine and each player in a game
const LIE = {
  hold: .35, low: .42, k: 0, h: 0, air: 0, n: 0,
  fresh() { this.k = this.h = this.air = this.n = this.rise = 0; if (G.P) { G.P.prone = 0; G.P.prP = {}; } },
  // may somebody lie down right now: only standing still
  ok(P) { return !P.down && !P.dead && !P.vlt && P.gnd && !(P.sl > 0) && !P.sprint && !G.over && !G.moving(); },
  go(P) { P.prone = 1; P.crouch = true; P.sprint = false; this.h = 0; this.n++; Snd.play('prdown'); Feel.rum(.28, .22, 110); },
  up(P, crouch) { P.prone = 0; P.crouch = !!crouch; this.h = 0; Snd.play('prup'); },
  tick(P, dt) {
    const d = In.d, p = In.p; this.air = P.gnd ? 0 : this.air + dt;
    if (P.prone) { if (P.down || P.dead || P.vlt || P.sl > 0 || this.air > .22) this.up(P, 0); else if (p.jump) { p.jump = 0; this.up(P, 0); } else if (p.slide) { if (G.moving()) { P.prone = 0; P.crouch = false; this.h = 0; } /* out of a crawl it is a slide */ else { p.slide = 0; this.up(P, 1); } } else if (p.sprint || In.mode === 'keys' && d.sprint) this.up(P, 0); }
    else { if (p.slide) this.h = this.ok(P) ? 1e-6 : 0; if (!d.slide) this.h = 0; else if (this.h > 0) { if (!this.ok(P)) this.h = 0; else if ((this.h += dt) >= this.hold) this.go(P); } }
    if (P.prone) { P.crouch = true; P.sprint = false; this.perk(P); } this.k = damp(this.k, P.prone ? 1 : 0, P.prone ? 8 : 10, dt); if (!P.prone && this.k < .01) this.k = 0;
  },
  // how high the eyes are: just off the floor, a little higher where the ground climbs ahead of you
  eye(P, b, dt) { const u = smooth(0, 1, this.k); if (!(u > .001)) return b; let r = 0; for (const d of [.35, .7]) { const h = World.H(P.x - Math.sin(P.yaw) * d, P.z - Math.cos(P.yaw) * d, P.y); if (h - P.y < .8) r = Math.max(r, h - P.y); } this.rise = damp(this.rise || 0, clamp(r, 0, .4), 9, dt); return lerp(b, this.low + this.rise, u); },
  // a machine likes it when you lie down in front of it
  perk(P) { if (this.k < .6) return; for (const s of SPOTS) if (s.k === 'soup' && SOUPS[s.id] && hypot(s.x - P.x, s.z - P.z) < 2.1 && Math.abs(World.H(s.x, s.z) - P.y) < 1.2) { const L = P.prP ||= {}; if (L[s.id]) continue; L[s.id] = 1; G.pay(100); Snd.play('prcoin', s.x, s.z); if (typeof Feel !== 'undefined') Feel.rum(.15, .5, 120); for (let i = 0; i < 9; i++) G.parts.push({ k: 6, x: s.x - Math.sin(FACE[s.f]) * .55, y: P.y + .55, z: s.z - Math.cos(FACE[s.f]) * .55, s: rnd(.014, .024), c: [1, .74, .22], a: 1, t: 0, l: rnd(.5, .9), vx: rnd(-1, 1) - Math.sin(FACE[s.f]) * 1.2, vy: rnd(1, 2.6), vz: rnd(-1, 1) - Math.cos(FACE[s.f]) * 1.2, g: 9, r: rnd(TAU) }); } },
};
Object.assign(FX, {
  prcoin(s, t, at) { const o = at(.34, .25); s.tone(o, t, .10, 1318, .45, 'triangle'); s.tone(o, t + .075, .38, 1976, .5, 'triangle'); s.tone(o, t + .075, .22, 3952, .12, 'sine'); s.noise(o, t + .02, .05, 5200, .22, 'bandpass', 4200, 6); s.tone(o, t + .16, .05, 210, .5, 'sine', 90); },
  prdown(s, t, at) { const o = at(.30, .05); s.noise(o, t, .16, 620, .8, 'lowpass', 130); s.noise(o, t + .10, .12, 380, 1, 'lowpass', 80); s.tone(o, t + .10, .12, 92, .8, 'sine', 44); s.noise(o, t + .02, .22, 2400, .16, 'bandpass', 1300, .8); },
  prup(s, t, at) { const o = at(.20, .05); s.noise(o, t, .22, 1500, .3, 'bandpass', 700, .8); s.noise(o, t + .14, .07, 420, .7, 'lowpass', 110); },
});
