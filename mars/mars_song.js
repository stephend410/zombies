// What Mars sounds like: its own score (tools/make_music.py), the song in the sun, and ears inside a helmet.
Object.assign(Mus.LEN, { menu: 48, low: 48, high: 48 });
{ const GONE = { boss: 1, boss1: 1, boss2: 1, enfin: 1, club: 1 }, need = Mus.need, t0 = Mus.tick; Mus.need = function (n) { if (!GONE[n]) need.call(this, n); };
  Mus.boss = function (l = 0) { this.bigL = l < 0 ? 0 : 1; }; Mus.enf = function () { }; Mus.clubAt = () => null;
  Mus.tick = function (dt) { const b = G.bossMus; if (b) G.bossMus = 0; const on = G.mode !== 'menu' && !G.over; if (!on) this.bigL = 0; try { if (LSong.on) this.duck = Math.max(this.duck || 0, .3); t0.call(this, dt); } finally { if (b) G.bossMus = b; } this.big = damp(this.big || 0, on && (b || this.bigL || G.zs.some(z => z.b)) ? 1 : 0, 1, dt); if (this.big > .02) this.hot = Math.max(this.hot, .95 * this.big); LSong.tick(dt); }; }
// The song. It is only fetched when somebody has a sniper in hand, so nobody waits for it at the start
const LSong = { on: 0, t: 0, LEN: 88.7, buf: null, src: null, g: null,
  async fetch() { if (this.buf || this.ld || !Mus.ac) return; this.ld = 1; try { const r = await fetch(musAt('sun')); if (!r.ok) throw Error(r.status); const b = await r.arrayBuffer(); this.buf = await new Promise((ok, no) => { const p = Mus.ac.decodeAudioData(b, ok, no); p && p.catch && p.catch(no); }); } catch (e) { this.err = String(e && e.message || e); this.ld = 0; } },
  playing() { return !!this.on; },
  play() { if (this.on) return; this.on = 1; this.t = 0; this.fetch(); this.go(); },
  go() { if (!this.buf || this.src || !Mus.live) return; const a = Mus.ac, s = a.createBufferSource(), g = a.createGain(); s.buffer = this.buf; g.gain.value = 1; s.connect(g); g.connect(Mus.out); s.start(0, Math.min(this.t, this.LEN - 1)); this.src = s; this.g = g; },
  tick(dt) { const P = G.P; if (!this.buf && !this.ld && P && G.mode !== 'menu' && P.guns.some(w => GUNS[w.id] && GUNS[w.id].cls === 'sniper')) this.fetch(); if (!this.on) return; if (G.mode === 'menu' || G.over) return this.stop(); if (G.mode === 'pause' && !Net.on) { if (this.src) { this.cut(.1); } return; } this.t += dt; this.go(); if (this.g) this.g.gain.value = damp(this.g.gain.value, G.mode === 'pause' ? .45 : 1, 4, dt); if (this.t > this.LEN) this.stop(); },
  cut(k) { if (!this.src) return; try { this.g.gain.setTargetAtTime(0, Mus.ac.currentTime, k); this.src.stop(Mus.ac.currentTime + k * 6); } catch (e) { } this.src = this.g = null; },
  stop() { this.on = 0; this.cut(.3); } };
// Shots and steps reach you through your suit: a bit more thump, a bit less sparkle, and hardly any echo, since there is nothing out here to throw it back
{ const s0 = Snd.start; Snd.start = function () { s0.call(this); const a = this.ac; if (!a || this.helm || !this.out || !this.mst) return; try { const lo = a.createBiquadFilter(), hi = a.createBiquadFilter(); lo.type = 'lowshelf'; lo.frequency.value = 170; lo.gain.value = 3; hi.type = 'highshelf'; hi.frequency.value = 3400; hi.gain.value = -7; this.out.disconnect(); this.out.connect(lo); lo.connect(hi); hi.connect(this.mst); if (this.rev) this.rev.gain.value = .12; this.helm = [lo, hi]; } catch (e) { } }; }
FX.lland = (s, t, at) => { const o = at(.6, .1, .5); s.tone(o, t, .5, 74, .9, 'sine', 34, .004); s.noise(o, t, .5, 420, .7, 'lowpass', 120); s.noise(o, t + .04, .9, 2600, .16, 'bandpass', 900, .8); };
{ const f0 = floorOf; floorOf = function (x, z, y) { const g = World.H(x, z); return y !== undefined && y > g + .3 ? f0(x, z, y) : 'dirt'; }; } // dust under your boots
