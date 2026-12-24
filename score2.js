// The flute leads the score. The tracks underneath (drums, guitar, the dark layer) are loops; the flute is a book of phrases that the game picks from, always on the beat and never the same twice running, and it stops for anything you have to hear.
// Also the jingles that the perk machines play. Everything is made by our own code: sound/make/music3.py. The two lines below are written from its output: [start, length] in the sheet
const FLAT = {"calm":[[0.1205,5.427],[5.668,6.365],[12.153,6.365]],"prowl":[[18.638,6.742],[25.5005,7.367],[32.988,5.961],[39.0692,6.899],[46.088,6.899]],"hunt":[[53.1067,6.43],[59.6567,6.43],[66.2067,6.117],[72.4442,6.274]],"dark":[[78.8379,7.302],[86.2604,6.99],[93.3704,7.302],[100.7929,6.99]],"boss":[[107.9029,4.859],[112.8815,5.287],[118.2886,5.073],[123.4815,5.073]]};
const JGAT = {"broth":[0.1205,8.6],"quick":[8.8405,7.184],"double":[16.1446,8.7],"legs":[24.9646,7.319],"second":[32.4039,8.799],"sling":[41.3234,8.8],"blast":[50.2434,9.0]};
const Flt = {
  Q: { m: 2.5, boss: 60 / 140 * 4 }, // one bar, in seconds
  LV: { calm: .60, prowl: .62, hunt: .60, dark: .62, boss: .74 }, cur: null, next: 0, hold: 0, was: [], n: 0, log: [],
  // which page of the book fits what is going on right now. Null: silence
  page() { const r = G.round, M = Mus; if (G.mode === 'menu' || G.mode === 'pause' && !(Net.on && Net.playing) || G.over || M.en || r < 1 || M.duck > 0) return null; if (M.bs > .5) return 'boss'; if (M.bon || G.bossMus) return null; if (M.calm || M.hot < .10) return r > 11 && !M.calm ? 'dark' : 'calm'; const d = clamp((r - 7) / 14, 0, .75); return M.hot > .5 ? this.n % 3 === 2 && d > .2 ? 'dark' : 'hunt' : this.rnd() < d ? 'dark' : 'prowl'; },
  rnd: Math.random,
  // how many empty bars after a phrase: long silences while it is quiet, short ones when they are all over you
  rest(p) { return p === 'boss' ? 1 : p === 'calm' ? 2 + (this.rnd() * 2 | 0) : p === 'hunt' ? 1 + (this.rnd() * 2 | 0) : 2 + (this.rnd() * 3 * (1 - Mus.hot) | 0); },
  play(p, when) { const M = Mus, a = M.ac, L = FLAT[p]; let i = this.rnd() * L.length | 0; for (let k = 0; k < L.length && this.was.includes(p + i); k++) i = (i + 1) % L.length; this.was.push(p + i); if (this.was.length > 2) this.was.shift(); const [o, l] = L[i], s = a.createBufferSource(), g = a.createGain(); s.buffer = M.flb; g.gain.value = this.LV[p]; s.connect(g); g.connect(M.flg); s.start(when, o, l); this.cur = { s, g, p, i, t: when, e: when + l }; this.n++; this.log.push([p, i, +when.toFixed(2)]); if (this.log.length > 60) this.log.shift(); return l; },
  hush(t = .25) { const c = this.cur; if (!c) return; this.cur = null; const n = Mus.ac.currentTime; try { c.g.gain.setTargetAtTime(0, n, t); c.s.stop(n + t * 6); } catch (_) { } },
  // leave room for a sound that matters: d of the flute goes away for t seconds
  duck(d, t) { const g = Mus.flk; if (!g) return; const n = Mus.ac.currentTime; try { g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(1 - d, n, .05); g.gain.setTargetAtTime(1, n + t, .4); } catch (_) { } },
  tick() {
    const M = Mus; if (!M.live || !M.flb) return; const n = M.ac.currentTime, p = this.page(), c = this.cur; M.flg.gain.value = G.mode === 'pause' ? .4 : 1;
    if (c && (p === null || (c.p === 'boss') !== (p === 'boss') || c.p === 'hunt' && p === 'calm')) this.hush(M.en ? .08 : .25); if (this.cur && n > this.cur.e) this.cur = null;
    if (p !== this.pg) { this.pg = p; if (p) this.next = Math.max(this.next === Infinity ? 0 : Math.min(this.next, n + 5), n + (p === 'boss' ? .4 : p === 'hunt' ? .2 : 1.2)); } if (!p || this.cur || n < this.next || n < this.hold) return;
    const src = p === 'boss' ? 'boss' : 'low', t0 = M.t0 && M.src[src] ? M.t0[src] : undefined; if (t0 === undefined) return; const q = p === 'boss' ? this.Q.boss : this.Q.m, two = p === 'hunt' || p === 'boss' ? 1 : 2, k = Math.ceil((n + .06 - t0) / (q * two)) * two, at = t0 + k * q; if (at - n > .30) return; // wait for the bar, then book it just ahead of time
    const l = this.play(p, at); this.next = at + (Math.ceil(l / q - .35) + this.rest(p)) * q - .3;
  },
};
{ const l0 = Mus.loop, t0 = Mus.tick, d0 = Mus.load, s0 = Mus.sting, S0 = Mus.start; Object.assign(Mus.LEN, { calm: 20, dark: 20 });
  // one long sheet, kept at half the sample rate: half the memory, and nothing in it is that high
  Mus.half = async function (ac, B) { const d = B.getChannelData(0), sr = B.sampleRate; let i = 0; while (i < sr && Math.abs(d[i]) < .3) i++; if (i >= sr) throw Error('no marker'); const n = (d.length - i) >> 1, o = ac.createBuffer(1, n, sr / 2), q = o.getChannelData(0); for (let a = 0; a < n; a += 200000) { const b = Math.min(n, a + 200000); for (let k = a, j = i + a * 2; k < b; k++, j += 2) q[k] = (d[j] + d[j + 1]) * .5; if (b < n) await new Promise(r => setTimeout(r, 0)); } return o; };
  Mus.start = function () { const was = this.ac; S0.call(this); const a = this.ac; if (!a || this.bed) return; this.bed = a.createGain(); this.bed.connect(this.out); this.flg = a.createGain(); this.flk = a.createGain(); this.flg.connect(this.flk); this.flk.connect(this.out); };
  Mus.load = async function () { await d0.call(this); for (const n of ['start2', 'calm']) if (!this.buf[n]) await this.one1(n); if (!this.flb && !this.buf.flute) { await this.one1('flute'); const B = this.buf.flute; this.buf.flute = null; if (B) try { this.flb = await this.half(this.ac, B); } catch (e) { this.err = 'flute: ' + e.message; } } };
  Mus.loop = function (n, off = 0, when = 0) { const o = this.out, sub = this.bed && (n === 'low' || n === 'high'); (this.t0 ||= {})[n] = (when || this.ac.currentTime) - off; if (sub) this.out = this.bed; try { l0.call(this, n, off, when); } finally { this.out = o; } };
  // the first nights open in the open key; from round ten on the chord is sour and the flute climbs higher
  Mus.sting = function (n, v) { Flt.hush(.12); if (n === 'start' && G.round >= 10 && this.buf.start2) n = 'start2'; s0.call(this, n, v); if (n === 'end' && this.live) Flt.hold = this.ac.currentTime + 6.5; };
  Mus.tick = function (dt) {
    t0.call(this, dt); if (!this.live || !this.bed) return; const on = G.mode !== 'menu' && !G.over, r = G.round, a = this.ac, pz = G.mode === 'pause' ? .5 : 1, dk = this.duck > 0 ? .35 : 1;
    if (on && r > 6 && !this.lazy.dark) { this.lazy.dark = 1; if (!this.buf.dark && this.one1) this.one1('dark'); }
    // between rounds the drums step back and the guitar comes out
    const qt = on && this.calm && !this.en; this.bdv = damp(this.bdv ?? 1, qt ? .42 : 1, qt ? 1.2 : 1.6, dt); this.bed.gain.value = this.bdv;
    const W = { calm: qt ? .85 * dk * pz * (1 - this.bs) : 0, dark: on && r > 7 && !this.calm ? (.25 + .5 * smooth(8, 20, r)) * dk * pz * this.ebs * (1 - this.bs) : 0 }; if (this.en) W.calm = W.dark = 0;
    for (const n in W) { if (W[n] > .01 && this.buf[n] && !this.src[n] && this.src.low && this.t0 && this.t0.low !== undefined) { const t = a.currentTime + .03; this.loop(n, Math.max(0, t - this.t0.low) % this.LEN[n], t); } const g = this.gn[n]; if (this.src[n] && g) { const v = g.gain.value = damp(g.gain.value, W[n], this.en ? 4 : n === 'calm' ? 1.6 : .8, dt); if (v < .002 && W[n] <= .01) this.stop(n); } }
    Flt.tick();
  };
}
// ---- the machines sing ----
const Jing = {
  LV: { blast: 1.32, sling: .84, quick: .92, second: .95 }, // so that all seven come out equally loud
  L: [], near: 0, nk: null, cool: {}, buf: null, n: 0,
  async load() { if (this.buf || this.ld || !Snd.ac) return; this.ld = 1; try { const r = await fetch(musAt('jing')); if (!r.ok) throw Error(r.status); const b = await r.arrayBuffer(), B = await new Promise((ok, no) => { const p = Snd.ac.decodeAudioData(b, ok, no); p && p.catch && p.catch(no); }); this.buf = await Mus.half(Snd.ac, B); } catch (e) { this.err = String(e && e.message || e); this.ld = 0; this.no = (this.no || 0) + 1; } },
  spot(id, x, z) { return SPOTS.find(s => s.k === 'soup' && s.id === id && (x === undefined || hypot(s.x - x, s.z - z) < 4.5)); },
  lvl(j) { const L = Snd.lis, dx = j.x - L.x, dz = j.z - L.z, d = hypot(dx, dz), up = G.P && Math.abs(G.P.y - j.y) > 2.4 ? .35 : 1; return { v: j.v * up / (1 + d * d * .030), d, p: clamp((dx * Math.cos(L.yaw) - dz * Math.sin(L.yaw)) / (d + 1.5), -.8, .8) }; },
  // out of a small speaker behind a tin front, at the machine itself. v: how loud. Never over the Enforcer, and one at a time from each machine
  play(id, x, y, z, v = .55) { const S = Snd, q = JGAT[id]; if (!q || !Cfg.snd || !S.live || !this.buf || Mus.en) return false; for (const j of this.L) if (j.id === id || this.L.length > 1) this.off(j, .12); const a = S.ac, t = a.currentTime, s = a.createBufferSource(), h = a.createBiquadFilter(), l = a.createBiquadFilter(), g = a.createGain(), p = a.createStereoPanner ? a.createStereoPanner() : null, w = a.createGain(), j = { id, x, y, z, v: v * (this.LV[id] || 1), s, g, p, l, e: t + q[1] }; h.type = 'highpass'; h.frequency.value = 150; l.type = 'lowpass'; const m = this.lvl(j); g.gain.value = m.v; l.frequency.value = 6500; if (p) p.pan.value = m.p; w.gain.value = .16; s.buffer = this.buf; s.connect(h); h.connect(l); l.connect(g); if (p) { g.connect(p); p.connect(S.out); } else g.connect(S.out); g.connect(w); w.connect(S.wrev); s.start(t, q[0], q[1]); this.L.push(j); this.n++; if (m.v > .12) { if (Mus.dip) Mus.dip(Math.min(.62, m.v * 1.4), q[1] - .5); if (Mus.ac) Flt.hold = Math.max(Flt.hold, Mus.ac.currentTime + q[1]); Flt.duck(.8, q[1] - .5); } return true; },
  off(j, t = .3) { if (j.x0) return; j.x0 = 1; const n = Snd.ac.currentTime; try { j.g.gain.setTargetAtTime(0, n, t); j.s.stop(n + t * 5); } catch (_) { } j.e = n; },
  tick(dt) {
    if (!Snd.ac) return; if (!this.buf && !this.ld && Snd.buf && !((this.no || 0) > 2) && (G.mode !== 'menu' || Snd.buf2)) this.load(); const n = Snd.ac.currentTime, P = G.P; for (const j of this.L) { if (j.x0) continue; if (G.mode === 'menu' || Mus.en) { this.off(j, .1); continue; } const m = this.lvl(j); j.g.gain.value = damp(j.g.gain.value, m.v, 9, dt); j.l.frequency.value = clamp(6500 * 7 / Math.max(7, m.d), 500, 6500); if (j.p) j.p.pan.value = damp(j.p.pan.value, m.p, 9, dt); } this.L = this.L.filter(j => j.e > n);
    // stand by one for a while and it hums its tune at you, softly, only for you
    if (!P || G.mode !== 'play' || P.down || P.dead || G.over) { this.near = 0; return; } let b = null; for (const s of SPOTS) if (s.k === 'soup' && hypot(s.x - P.x, s.z - P.z) < 3.4 && Math.abs(World.H(s.x, s.z) - P.y) < 2) b = s; if (!b || b.id !== this.nk) { this.nk = b && b.id; this.near = 0; return; } this.near += dt; if (this.near < 8 || !(G.pow || b.id === 'second') || this.cool[b.id] > G.t || Mus.en || Mus.hot > .8) return; this.near = 0; this.cool[b.id] = G.t + 80; this.play(b.id, b.x, World.H(b.x, b.z) + 1.6, b.z, .20);
  },
};
{ const t0 = Snd.tick, p0 = Snd.play, g0 = G.start; // what the flute makes way for: [how much of it goes, how long, from how far away it still counts]
  const ROOM = { zscream: [.65, 1.3, 26], brute: [.6, 1.2, 26], boss: [.6, 1.4, 40], zattack: [.45, .7, 7], egring: [1, 3.6, 60], kingline: [1, 5, 0], enfyell: [1, 2, 0], offyell: [.9, 2, 0], enfsee: [1, 3, 0], doorkick: [.7, 1, 20], groan: [.25, 1.2, 9], down: [.8, 2, 0], hurt: [.35, .5, 0] };
  Snd.play = function (k, x, z, p) { const r = ROOM[k]; if (r && Mus.ac && (x === undefined || x === null || !r[2] || hypot(x - this.lis.x, z - this.lis.z) < r[2])) { Flt.duck(r[0], r[1]); if (k === 'egring' && !(p < .25)) Flt.hold = Math.max(Flt.hold, Mus.ac.currentTime + 4.5); } return p0.call(this, k, x, z, p); };
  let last = 0; Snd.tick = function () { t0.call(this); const n = performance.now() / 1000, dt = clamp(n - last, 0, .05); last = n; Jing.tick(dt); };
  G.start = function () { g0.call(this); Jing.cool = {}; Jing.near = 0; Flt.hold = 0; Flt.was = []; };
}
