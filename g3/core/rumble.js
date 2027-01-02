// What the controller does in your hands. Every kind of gun kicks its own way, and blows, landings, slides, doors, machines and the Enforcer's bike can be felt too.
// Two kinds of shake: short kicks (Feel.rum), and a low one that goes on for as long as something lasts (a slide, the bike), worked out again every tenth of a second. Off, Low or Full, in Controls.
const RUML = ['Off', 'Low', 'Full'], Rum = {
  amt: [0, .5, 1], q: [], lowT: -9e9, t: 0, k: 0, w: 0,
  lv() { return Cfg.vib === false ? 0 : Cfg.vibs === 1 ? 1 : 2; },
  set(n) { n = clamp(n, 0, 2); Cfg.vibs = n; Cfg.vib = n > 0; Feel.bad = 0; if (n) { Feel.on = 0; Feel.last = -9e9; Feel.rum(.7, .7, 200); } else { this.q = []; Feel.hush(); } },
  item() { const n = this.lv(); return { t: 'Vibration', v: RUML[n], on: n > 0, lr: d => this.set((this.lv() + (d < 0 ? 2 : 1)) % 3), f: () => this.set((this.lv() + 1) % 3), sub: 'Off, Low or Full. For controllers that can shake' }; },
  // the motor of the controller that is playing, or null: some have none, and an iPad hides them for many
  motor() { const p = In.pad; if (!p) return null; const A = p.vibrationActuator; if (A && A.playEffect) return A; const H = p.hapticActuators && p.hapticActuators[0]; return A && A.pulse ? A : H && H.pulse ? H : null; },
  send(k, w, ms) { const A = this.motor(), s = this.amt[this.lv()]; if (!A || !s) return false; k = clamp(k * s, 0, 1); w = clamp(w * s, 0, 1); Feel.act = A; const no = () => { Feel.bad++; }; const q = A.playEffect ? A.playEffect('dual-rumble', { startDelay: 0, duration: Math.round(ms), strongMagnitude: k, weakMagnitude: w }) : A.pulse(Math.max(k, w * .6), Math.round(ms)); q && q.catch && q.catch(no); return true; },
  can() { return Feel.bad <= 3 && In.mode === 'pad' && !!In.pad && this.lv() > 0; },
  // one after another: [seconds from now, big motor, small motor, ms]
  seq(L) { for (const [s, k, w, ms] of L) if (s <= 0) Feel.rum(k, w, ms); else this.q.push([this.t + s, k, w, ms]); if (this.q.length > 24) this.q.splice(0, this.q.length - 24); },
  // 1 right beside it, 0 at r metres
  near(x, z, y, r) { const P = G.P; if (!P || P.dead) return 0; return clamp(1 - hypot(P.x - x, P.z - z, y === undefined ? 0 : (P.y - y) * 1.5) / r, 0, 1); },
  at(x, z, y, r, k, w, ms) { const f = this.near(x, z, y, r); if (f > .05) Feel.rum(k * f, w * f, ms); },
  low() { const P = G.P; let k = 0, w = 0; if (!P || P.dead || G.over) return [0, 0];
    // a slide is one push at the start, never a shake that goes on: a controller that is shaking hands its sticks over late in some browsers, and the view and your steps lag behind
    if (typeof ENF !== 'undefined' && (ENF.s === 1 || ENF.s === 6)) try { const b = ENF.bike(), f = this.near(b.x, b.z, undefined, 40); if (f > .02) { const g = .7 + .3 * Math.sin(this.t * 27); k = Math.max(k, .85 * f * f * g); w = Math.max(w, .30 * f * f); } } catch (e) { }
    if (typeof FRG !== 'undefined' && FRG.st === 1) { const f = this.near(FGX, FGZ + 1, HI, 18); k = Math.max(k, .5 * f * (.6 + .4 * Math.sin(this.t * 19))); w = Math.max(w, .22 * f); } return [k, w]; },
  tick(dt) { this.t += dt; if (this.q.length) { const L = this.q.filter(q => q[0] <= this.t); if (L.length) { this.q = this.q.filter(q => q[0] > this.t); for (const [, k, w, ms] of L) Feel.rum(k, w, ms); } }
    const [k, w] = this.low(); this.k = k; this.w = w; if (k + w < .03 || !this.can()) return; const n = performance.now(); if (n - this.lowT < 90 || n < Feel.on && Feel.amp > Math.max(k, w * .8) * .9) return; this.lowT = n; try { this.send(k, w, 170); } catch (e) { Feel.bad++; } },
};
if (Cfg.vibs !== 0 && Cfg.vibs !== 1 && Cfg.vibs !== 2) Cfg.vibs = Cfg.vib === false ? 0 : 2;
// a small motor needs about a tenth of a second to get going: shorter or weaker than this and nobody feels it
Object.assign(Feel, {
  GUN: { pistol: [.34, .72, 95], dual: [.34, .78, 100], smg: [.30, .62, 85], rifle: [.48, .62, 105], lmg: [.74, .66, 130], shotgun: [1, .85, 230], sniper: [1, 1, 280], launcher: [1, .65, 340], horn: [.95, .55, 360], wonder: [.92, .85, 260], blade: [.30, .55, 95], bow: [.20, .60, 110] },
  rum(k, w, ms) { try { if (!Rum.can()) return false; const t = performance.now(), a = Math.max(k, w * .8); if (t < this.on && a < this.amp * .85) return false; if (t - this.last < 45 && a <= this.amp * 1.15) return false; if (!Rum.motor()) return false; this.last = t; this.on = t + ms; this.amp = a; return Rum.send(Math.max(k, Rum.k), Math.max(w, Rum.w), ms); } catch (e) { this.bad++; return false; } },
  shot(g) { const c = this.GUN[g.cls] || this.GUN.rifle; let [k, w, ms] = c; if (g.cls === 'rifle' && !g.auto && !g.burst) { k = .72; w = .7; ms = 140; } if (g.quiet) { k *= .6; w *= .65; } this.rum(k, w, ms); if ((g.cls === 'shotgun' || g.cls === 'sniper') && !g.auto) Rum.seq([[.38, .12, .42, 70]]); }, // and the bolt or the pump after it
});
{ const p0 = Snd.play, t0 = Feel.tick, d0 = G.doorFx, w0 = G.setPower, s0 = G.start, st0 = G.stab, u0 = UI.def;
  Snd.play = function (k, x, z, p) { if (x === undefined || x === null) { const P = G.P; if (P && G.mode === 'play') { if (k === 'land' && !p) { const v = -P.vy, f = smooth(2, 14, v); if (v > 1.5) Feel.rum(.22 + .78 * f, .22 + .4 * f, 80 + 190 * f); } else if (k === 'land') Feel.rum(.25, .25, 80); else if (k === 'heart') Rum.seq([[0, .62, .06, 95], [.19, .40, .02, 85]]); else if (k === 'throw') Feel.rum(.10, .32, 70); else if (k === 'mag2') Feel.rum(.14, .42, 60); else if (k === 'soup') Feel.rum(.22, .5, 260); } } return p0.call(this, k, x, z, p); };
  Feel.tick = function (dt) { t0.call(this, dt); if (G.mode === 'play' && !G.over) Rum.tick(dt); else { Rum.k = Rum.w = 0; Rum.q = []; } };
  Object.assign(G, {
    start() { Rum.q = []; s0.call(this); },
    doorFx(i) { d0.call(this, i); const d = DOORS[i], x = (d.r[0] + d.r[2]) / 2, z = (d.r[1] + d.r[3]) / 2; Rum.at(x, z, World.H(x, z), 13, .85, .6, 420); },
    setPower(me) { const was = this.pow; w0.call(this, me); if (!was && this.pow && this.mode === 'play' && this.t > 1) Rum.seq([[0, 1, .8, 380], [.42, .55, .3, 420], [.86, .30, .15, 520]]); },
    // the knife: a light tug when it cuts air, a real jolt when it lands
    stab() { const n = this.stats ? this.stats.hits : 0; const r = st0.call(this); if (this.stats && this.stats.hits > n) Feel.rum(.68, .80, 130); else Feel.rum(.08, .36, 70); return r; },
  });
  if (typeof FG !== 'undefined') { const b0 = FG.blow; FG.blow = function (a, r) { b0.call(this, a, r); Rum.at(a[0], a[2], a[1], 12, 1, .8, 170); }; }
  UI.def = function () { const L = u0.call(this); if (!Array.isArray(L)) return L; const i = L.findIndex(q => q && q.t === 'Vibration'); if (i >= 0) L[i] = Rum.item(); if (this.menu === 'controls') { const j = L.findIndex(q => q && q.t === 'Drift check'); L.splice(j < 0 ? 1 : j + 1, 0, Rum.item()); } return L; };
}
// the motors: a gun that fires ten times a second is one shake with a beat in it, not ten orders a second, and what goes on for long is asked for three times a second at most
{ const s0 = Rum.send, t0 = Rum.tick, use = [];
  Rum.send = function (k, w, ms) { const n = performance.now(); while (use.length && use[0][0] < n - 1000) use.shift(); const busy = use.reduce((a, q) => a + q[1], 0), v = Math.max(k, w * .8); if (use.length && n - use[use.length - 1][0] < 120 && v < .9 || use.length >= 5 && v < .85 || busy > 520 && v < .7) return false; const r = s0.call(this, k, w, ms); if (r) { use.push([n, Math.min(ms, 400)]); } return r; };
  Rum.tick = function (dt) { const l0 = this.low, n = performance.now(); if (n - this.lowT < 300) { this.low = () => [0, 0]; try { return t0.call(this, dt); } finally { delete this.low; if (this.low !== l0) this.low = l0; } } return t0.call(this, dt); };
  // you feel what happens to you, not a door or a machine at the other end of the house: half the old reach. The heartbeat is for when it is nearly over, once a beat
  const n0 = Rum.near, q0 = Rum.seq; Rum.near = function (x, z, y, r) { return n0.call(this, x, z, y, r * .45); };
  Rum.seq = function (L) { if (L.length === 2 && L[0][1] === .62 && L[0][3] === 95) { if (!(G.P && G.P.hp < 30)) return; L = [[0, .42, .04, 90]]; } return q0.call(this, L); };
}
