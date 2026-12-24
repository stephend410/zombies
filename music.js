// The score: original jungle night music made for this game. A menu tune, a low creeping layer, a drumming layer that rises with the horde, and three short pieces. Macaws call at the end of the one that opens a round and the one that closes it.
const MV = globalThis.FAVELA_V ? '?' + globalThis.FAVELA_V : '';
const Mus = {
  ac: null, buf: {}, src: {}, gn: {}, want: {}, hot: 0, last: 0, LEN: { menu: 72 * 60 / 74, low: 64 * 60 / 88, high: 64 * 60 / 88 },
  start() {
    if (!Cfg.mus) return; if (this.ac) { if (this.ac.state !== 'running' && this.ac.resume) { const q = this.ac.resume(); q && q.catch && q.catch(() => { }); } return; } const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
    try { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) { } const a = this.ac = new AC(); this.out = a.createGain(); this.out.gain.value = Cfg.mvol; this.lp = a.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.out.connect(this.lp); this.lp.connect(a.destination); a.resume && a.resume(); this.load(); } catch (e) { this.ac = null; }
  },
  async load() { const one = async n => { try { const r = await fetch('music/' + n + '.mp3' + MV); if (!r.ok) throw Error(r.status); const b = await r.arrayBuffer(); this.buf[n] = await new Promise((ok, no) => { const p = this.ac.decodeAudioData(b, ok, no); p && p.catch && p.catch(no); }); } catch (e) { this.err = n + ': ' + (e && e.message || e); this.elem(n); } }; await one(G.mode === 'menu' ? 'menu' : 'low'); await Promise.all(['menu', 'low', 'high', 'start', 'end', 'over'].filter(n => !this.buf[n] && !(this.el && this.el[n])).map(one)); },
  elem(n) { if (typeof Audio === 'undefined') return; const e = new Audio('music/' + n + '.mp3' + MV); e.loop = !!this.LEN[n]; e.volume = 0; (this.el = this.el || {})[n] = e; }, // plain player, if the browser won't hand the file over
  get live() { return !!this.ac && this.ac.state === 'running' && Cfg.mus; },
  toggle() { if (Cfg.mus) this.start(); else if (this.ac) { this.ac.suspend && this.ac.suspend(); for (const n in this.el || {}) this.el[n].pause(); } }, vol() { if (this.ac) this.out.gain.value = Cfg.mvol; },
  loop(n, off = 0) { const a = this.ac, s = a.createBufferSource(), g = a.createGain(); s.buffer = this.buf[n]; s.loop = true; s.loopStart = .55; s.loopEnd = .55 + this.LEN[n]; g.gain.value = 0; s.connect(g); g.connect(this.out); s.start(0, .55 + off); this.src[n] = s; this.gn[n] = g; this.want[n] = 0; },
  stop(n) { if (this.src[n]) { try { this.src[n].stop(); } catch (_) { } this.src[n] = null; } },
  sting(n, v = .9) { if (!this.live) return; this.duck = n === 'over' ? 14 : n === 'end' ? 8.5 : 5; this.stung = n; if (this.buf[n]) { const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = this.buf[n]; g.gain.value = v; s.connect(g); g.connect(this.out); s.start(0); if (this.one) try { this.one.stop(); } catch (_) { } this.one = s; } else if (this.el && this.el[n]) { const e = this.el[n]; e.volume = v * Cfg.mvol; e.currentTime = 0; const q = e.play(); q && q.catch && q.catch(() => { }); } },
  // called every frame: decides how loud each layer should be
  tick(dt) {
    const m = G.mode, on = m !== 'menu', r = G.round; if (this.m !== m && !on && this.m) { if (this.one) try { this.one.stop(); } catch (_) { } this.duck = 0; } this.m = m;
    if (on && r !== this.last) { if (r > 0) this.sting('start', .85); this.last = r; this.calm = false; } if (!on) { this.last = 0; this.ov = 0; }
    if (on && r > 0 && !this.calm && G.wait > 0 && !G.zs.some(z => !z.b) && !G.over) { this.calm = true; this.sting('end', .8); } if (on && G.over && !this.ov) { this.ov = 1; this.sting('over', 1); }
    if (!this.live) return; this.duck = Math.max(0, (this.duck || 0) - dt);
    const P = G.P; let near = 0; if (on && P) for (const z of G.zs) near += clamp(1.25 - hypot(z.x - P.x, z.z - P.z) / 24, 0, 1); const heat = on && !this.calm && !G.over ? clamp((r - 1) / 14, 0, .45) + clamp(near / 11, 0, .8) : 0; this.hot = damp(this.hot, clamp(heat, 0, 1), heat > this.hot ? .8 : .25, dt);
    const d = this.duck > 0 ? .30 : 1, pz = m === 'pause' ? .45 : 1, W = this.want; W.menu = on ? 0 : .85; W.low = on && !G.over ? (.62 + .2 * this.hot) * d * pz : 0; W.high = on && !G.over ? smooth(.16, .85, this.hot) * .78 * d * pz : 0;
    if (this.buf.menu && !this.src.menu && W.menu > 0) this.loop('menu'); if (on && this.buf.low && this.buf.high && !this.src.low) { this.loop('low'); this.loop('high'); this.want.low = W.low; }
    for (const n of ['menu', 'low', 'high']) { const g = this.gn[n]; if (this.src[n] && g) { const v = g.gain.value = damp(g.gain.value, W[n] || 0, n === 'high' ? 1.4 : 1.8, dt); if (v < .002 && (n === 'menu' ? on : !on)) { this.stop('menu' === n ? 'menu' : n); } } else if (this.el && this.el[n]) { const e = this.el[n], v = clamp((W[n] || 0) * Cfg.mvol, 0, 1); e.volume = v; if (v > .01 && e.paused) { const q = e.play(); q && q.catch && q.catch(() => { }); } else if (v <= .01 && !e.paused) e.pause(); } }
    const cut = on && P && (P.down || P.dead) ? 520 : m === 'pause' ? 1500 : 18000; this.lp.frequency.value = damp(this.lp.frequency.value, cut, 3, dt);
  },
};
