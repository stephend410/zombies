// Moving is yours alone. Shared by every map; load it after prone.js, steady.js, rumble.js and quick.js.
// 1. Only what you hold in your hands moves you: a trackpad can't turn the view of somebody who plays on a controller, a key whose release the Mac never told us about lets go, and a stick that rests a little off its middle is a stick at rest.
// 2. Standing up, running and sliding answer every time. 3. Nothing small stops you, and the edge of a doorway hands you round itself.
// ================================ what comes in from the hands ================================
const HANDS = { mouse: 0, keys: 0, late: 0, quiet: [0, 0], rest: [0, 0], n: 0, t0: 0, // how often each of them would have moved you. Kept on this device only, under 'zhands', so a complaint can be traced
  S: { id: '', ts: -1, at: 0, max: 0, n: 0, big: 0, v: [0, 0, 0, 0] }, rumAt: -9e9,
  // the last time the motors were told to do something, and whether that is recent
  shook() { return performance.now() - this.rumAt < 450; },
  save() { try { localStorage.setItem('zhands', JSON.stringify({ mouse: Math.round(this.mouse), keys: this.keys, late: this.late, quiet: this.quiet.map(Math.round), rest: this.rest.map(v => +v.toFixed(3)), n: this.n })); } catch (e) { } },
  // a controller that reports all the time and then says nothing while a stick is out has not been heard, it is not being held: some browsers hand reports over late while the motors run. Only for controllers that have shown they talk all the time
  heard(pad, a) {
    const S = this.S, now = performance.now(), id = pad.id + '|' + pad.index, out = Math.max(hypot(a[0] || 0, a[1] || 0), hypot(a[2] || 0, a[3] || 0)) > .3; if (S.id !== id) Object.assign(S, { id, ts: -1, at: now, max: 0, n: 0, big: 0, v: [0, 0, 0, 0] });
    if (pad.timestamp !== S.ts) { const g = now - S.at; if (S.ts >= 0 && S.out) { S.n++; S.big *= .9997; if (g > 60) { if (hypot((a[0] || 0) - S.v[0], (a[1] || 0) - S.v[1]) + hypot((a[2] || 0) - S.v[2], (a[3] || 0) - S.v[3]) < .3) S.big++; /* it comes back where it was: the thumb was simply still */ } else S.max = Math.max(S.max * .9995, g); const i = this.shook() ? 1 : 0; if (g < 3000) this.quiet[i] = Math.max(this.quiet[i], g); } S.ts = pad.timestamp; S.at = now; S.out = out; S.lt = 0; S.v = [a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0]; return 1; }
    // three times its own longest pause, but never less than 45 thousandths of a second: from there it lets go within two or three pictures. A controller that only speaks up when something changes shows long pauses all the time and is left alone
    const q = now - S.at, w = clamp(S.max * 3, 45, 120); if (!out || S.n < 600 || S.big > 1.6 || q < w) return 1; if (!S.lt) { S.lt = 1; this.late++; } return clamp(1 - (q - w) / 35, 0, 1);
  } };
// what it has counted, to read out loud: Settings, Controls, Drift check. Pressing it starts the count again
HANDS.say = function () { const q = this.quiet, l = Math.max(q[0], q[1]); return 'Late ' + this.late + '  \u00b7  Longest wait ' + (l / 1000).toFixed(1) + ' s' + (q[1] > q[0] ? ' (shaking)' : '') + '  \u00b7  Stuck keys ' + this.keys + '  \u00b7  Trackpad ' + Math.round(this.mouse) + '  \u00b7  Stick rest ' + Math.round(this.rest[0] * 100) + ' / ' + Math.round(this.rest[1] * 100); };
try { const o = JSON.parse(localStorage.getItem('zhands') || 'null'); if (o && Array.isArray(o.quiet) && Array.isArray(o.rest)) Object.assign(HANDS, { mouse: +o.mouse || 0, keys: +o.keys || 0, late: +o.late || 0, quiet: o.quiet.map(Number), rest: o.rest.map(Number) }); } catch (e) { }
{ const d0 = UI.def; UI.def = function () { const L = d0.call(this); if (Array.isArray(L) && this.menu === 'controls' && !L.some(q => q && q.t === 'Drift check')) { const j = L.findIndex(q => q && q.t === 'Stick dead zone'); L.splice(j < 0 ? 1 : j + 1, 0, { t: 'Drift check', v: '', sub: HANDS.say(), f: () => { Object.assign(HANDS, { mouse: 0, keys: 0, late: 0, quiet: [0, 0], rest: [0, 0] }); HANDS.save(); } }); } return L; }; }
if (Cfg.dz2 !== 1) { Cfg.dz2 = 1; if (!(Cfg.dead >= .16)) Cfg.dead = .16; } // healthy sticks come to rest up to a sixth of the way out. The slider still goes wherever you like
{ const i0 = In.init, c0 = In.calm, p0 = In.poll;
  const drop = () => { if (Object.values(In.keys).some(v => v)) HANDS.keys++; In.keys = {}; };
  In.init = function (el) { i0.call(this, el); const on = (t, e, f) => t && t.addEventListener && t.addEventListener(e, f);
    // with Cmd down a Mac never says that the other key came up again. So nothing pressed together with Cmd or Ctrl counts, and Cmd going up lets go of everything
    on(window, 'keydown', e => { if (e.metaKey || /^(Meta|OS)/.test(e.code)) drop(); else if (e.ctrlKey && !/^(Control|Shift)/.test(e.code)) this.keys[e.code] = 0; }); on(window, 'keyup', e => { if (/^(Meta|OS)/.test(e.code)) drop(); });
    if (typeof document !== 'undefined') { on(document, 'visibilitychange', drop); on(document, 'fullscreenchange', drop); } on(window, 'focus', drop); // the window changes size in the middle of a fight (a bar opens above the page, full screen comes or goes): nothing you held stays held, and the hitch it makes is no reason to draw a poorer picture
    on(window, 'resize', () => { drop(); this.mouseX = this.mouseY = this.edgeX = 0; try { const q = HANDS.rz; HANDS.rz = { t: performance.now() + 1200, ft: q ? q.ft : Main.ft, miss: q ? q.miss : Main.miss }; } catch (e) { } }); on(window, 'pagehide', () => HANDS.save()); };
  In.calm = function (pad, a) { const k = HANDS.heard(pad, a); c0.call(this, pad, a); if (k < 1) for (let i = 0; i < 4; i++) a[i] *= k;
    for (let i = 0; i < 2; i++) { const l = hypot(a[i * 2] || 0, a[i * 2 + 1] || 0), q = HANDS.rest; if (l < .3 && l > .04) q[i] = Math.max(q[i] * .99995, Math.abs(l - (HANDS['l' + i] ?? l)) < .004 ? l * .02 + q[i] * .98 : 0); HANDS['l' + i] = l; } HANDS.n++; };
  In.poll = function (dt) {
    // the mouse counts for whoever is on mouse and keys. A click or a key press takes you there, the first push of a stick brings you back
    const was = this.mode; if (was === 'pad') { const m = Math.abs(this.mouseX) + Math.abs(this.mouseY); if (m) { HANDS.mouse += m; this.mouseX = this.mouseY = 0; } this.edgeX = 0; }
    if (HANDS.rz) try { const q = HANDS.rz; if (performance.now() > q.t) HANDS.rz = null; else { Main.ft = q.ft; if (q.miss !== undefined) Main.miss = q.miss; Main.slow = 0; Main.cool = Math.max(Main.cool || 0, .4); } } catch (e) { HANDS.rz = null; }
    p0.call(this, dt); if (this.mode === 'pad' && was !== 'pad') { drop(); this.dx = this.dy = this.edgeX = 0; }
    if ((HANDS.t0 -= dt) < 0) { HANDS.t0 = 20; if (HANDS.n) HANDS.save(); }
  };
}
// the motors: a gun that fires ten times a second is one shake with a beat in it, not ten orders a second, and what goes on for long is asked for three times a second at most
if (typeof Rum !== 'undefined') { const s0 = Rum.send, t0 = Rum.tick, use = [];
  Rum.send = function (k, w, ms) { const n = performance.now(); while (use.length && use[0][0] < n - 1000) use.shift(); const busy = use.reduce((a, q) => a + q[1], 0), v = Math.max(k, w * .8); if (use.length && n - use[use.length - 1][0] < 120 && v < .9 || use.length >= 5 && v < .85 || busy > 520 && v < .7) return false; const r = s0.call(this, k, w, ms); if (r) { use.push([n, Math.min(ms, 400)]); HANDS.rumAt = n + ms; } return r; };
  Rum.tick = function (dt) { const l0 = this.low, n = performance.now(); if (n - this.lowT < 300) { this.low = () => [0, 0]; try { return t0.call(this, dt); } finally { delete this.low; if (this.low !== l0) this.low = l0; } } return t0.call(this, dt); };
  // you feel what happens to you, not a door or a machine at the other end of the house: half the old reach. The heartbeat is for when it is nearly over, once a beat
  const n0 = Rum.near, q0 = Rum.seq; Rum.near = function (x, z, y, r) { return n0.call(this, x, z, y, r * .45); };
  Rum.seq = function (L) { if (L.length === 2 && L[0][1] === .62 && L[0][3] === 95) { if (!(G.P && G.P.hp < 30)) return; L = [[0, .42, .04, 90]]; } return q0.call(this, L); };
}
// ================================ legs ================================
Object.assign(G, {
  // how long the stick has been pushed all the way forward. Shooting keeps you walking; reloading or a shot a moment ago never keeps you down in a crouch
  pushing(dt, fwd, up) { const P = this.P, d = In.d; if (!(fwd > .9) || d.aim || P.down || d.fire || P.ml > 0 || P.nadeT > 0 || P.kiln || P.draw > 0 || P.bash > 0) return 0; if (!up && (P.fireT <= .32 || P.rl > 0 && !P.mrun)) return 0; return (P.push || 0) + dt; },
  // moving fast enough that the crouch button means a slide
  fast(fwd) { const P = this.P; if (P.sprint) P.runT = this.t; return P.sl <= 0 && hypot(P.vx, P.vz) > 3.6 && (P.sprint || this.t - (P.runT ?? -9) < .55 && fwd > .25 || fwd > .85 && P.ads < .3); },
  // walls only: something in the way with room beside it. The way round is found up to half a metre to either side and you are carried there at walking pace, the way a shoulder rolls off a door frame
  skirt(o, hx, hz, wx, wz, dt) {
    const P = this.P, l = hypot(wx, wz), W = World; if (l < .35 || P.down) { P.rs = 0; return; } const dx = wx / l, dz = wz / l, want = Math.max(1.2, hypot(P.vx, P.vz)) * dt; if ((hx - P.x) * dx + (hz - P.z) * dz > want * .6) { P.rs = 0; return; }
    const px = -dz, pz = dx, lean = (hx - P.x) * px + (hz - P.z) * pz, first = P.rs || (lean < 0 ? -1 : 1), ok = (x, z) => W.free(x, z, P.y, .285) && Math.abs(W.H(x, z, P.y) - P.y) < .62;
    for (let s = .08; s < .74; s += .09) for (const q of [first, -first]) { const x = o.x + px * s * q, z = o.z + pz * s * q; if (!ok(x, z) || !ok(x + dx * .30, z + dz * .30) || !ok(x + dx * .55, z + dz * .55)) continue; const m = Math.min(s, 3.4 * Math.min(1, l) * dt); o.x += px * q * m; o.z += pz * q * m; P.rs = q; W.push(o, .30, P.y, P); return; }
    P.rs = 0;
  },
});
// lying down asks for a real hold, standing still or nearly: a tap that is a little long is a crouch
if (typeof PRN !== 'undefined') { PRN.hold = .62; const o0 = PRN.ok; PRN.ok = function (P) { return o0.call(this, P) && hypot(P.vx, P.vz) < 3.2 && hypot(In.mx, In.my) < .8; }; }
// small loose things are not walls for you: anything you could kick aside, and anything lower than a step
World.kick = o => (o.h <= 1.1 && (o.t === 'c' ? o.r : o.t === 's' ? 9 : Math.max(o.hx, o.hz)) <= .30 && !o.keep);
// a step up is a step, not a jump cut: the eyes follow the feet a tenth of a second later
{ const t0 = G.playerTick, c0 = View.gameCam; G.playerTick = function (dt, ...a) { const P = this.P; if (!P) return t0.call(this, dt, ...a); const y = P.y, g = P.gnd, r = t0.call(this, dt, ...a), d = P.y - y; P.stp = damp(P.stp || 0, 0, 12, dt); if (g && P.gnd && !P.vlt && Math.abs(d) < .8) { const e = Math.abs(d) - 4.5 * dt; if (e > 0) P.stp = clamp(P.stp - Math.sign(d) * e, -.6, .6); } if (Math.abs(P.stp) < .002) P.stp = 0; return r; };
  View.gameCam = function (dt, asp) { c0.call(this, dt, asp); const P = G.P; if (P && P.stp && this.cam && this.cam.eye) this.cam.eye[1] += P.stp; }; }
// the shake is a tremble with a shape, not a new throw of the dice for every picture
const trem = n => { const t = performance.now() / 1000; return Math.sin(t * 71 + n * 2.1) * .62 + Math.sin(t * 113 + n * 4.7) * .38; };
// ================================ the slide you hear ================================
// one short brush of cloth and boot, gone before the slide is: no thump at the start, no creaks, no grinding. Every floor only tints it
if (typeof Feel !== 'undefined' && Feel.soft) { const T = { stone: [420, 2300, 1], dirt: [300, 1500, 1], metal: [460, 2600, .85], wood: [360, 1800, .95], plank: [340, 1700, .95], tile: [480, 2700, .8], snow: [240, 1200, 1.1] };
  Feel.slide = function (fl, sd) { const R = seeded(sd * 7919 + 13), L = .46 + R() * .05, o = new Float32Array(this.SR * (L + .06) | 0), P = T[fl] || T.stone; this.soft(o, R, .004, L, P[0], P[1], 3 * P[2], (u, t) => smooth(0, .045, t) * Math.pow(1 - u, 2.1), u => 1.15 - .6 * u); this.soft(o, R, .004, L * .7, 130, 420, .9, (u, t) => smooth(0, .05, t) * Math.pow(1 - u, 2.4)); return this.fit(o, .105); }; }
// ================================ the box's light ================================
View.boxBeam = function (x, y, z, t) { const R = this.R, e = this.cam.eye, d = hypot(x - e[0], z - e[2]), w = clamp(d * .0062, .10, .62), k = (.92 + .08 * Math.sin(t * 1.7)) * smooth(1.5, 9, d) + .25; R.part(x, y + 70, z, w * 4.2, 1, .58, .15, .46 * Math.min(1, k), 0, 140, 0, 1); R.part(x, y + 70, z, w, 1, .86, .50, .80 * Math.min(1, k), 0, 140, 0, 1); };
// where houses stand in between, the upper part of it still shows through them, faintly: you always know which way to run
{ const h0 = UI.hud; UI.hud = function (dt) { const c = G.crates && G.crates[0], V = View.R && View.R.VP, P = G.P; if (V && P && c && !(c.bye > 3.4) && !this.menu && !G.over && !P.dead && !(typeof HU !== 'undefined' && HU.intro)) { const s = c.s, y = World.H(s.x, s.z), d = hypot(s.x - P.x, s.z - P.z), at = h => { const w = V[3] * s.x + V[7] * h + V[11] * s.z + V[15]; return w < .5 ? null : [(V[0] * s.x + V[4] * h + V[8] * s.z + V[12]) / w * .5 + .5, .5 - (V[1] * s.x + V[5] * h + V[9] * s.z + V[13]) / w * .5]; };
    const a = d > 12 && at(y + 7), b = a && at(y + 7 + d * 1.6); if (b && a[0] > -.05 && a[0] < 1.05) { const g = this.g, u = this.u, W = this.W, H = this.H, k = smooth(12, 24, d) * (P.ads > .5 ? .35 : 1), G1 = g.createLinearGradient(0, a[1] * H, 0, b[1] * H); G1.addColorStop(0, 'rgba(255,170,70,0)'); G1.addColorStop(.25, 'rgba(255,176,84,' + (.60 * k).toFixed(3) + ')'); G1.addColorStop(1, 'rgba(255,190,110,0)'); g.save(); g.strokeStyle = G1; for (const [w, o] of [[11, .30], [3.2, 1]]) { g.globalAlpha = o; g.lineWidth = w * u; g.beginPath(); g.moveTo(a[0] * W, a[1] * H); g.lineTo(b[0] * W, b[1] * H); g.stroke(); } g.restore(); } }
  return h0.call(this, dt); }; }
