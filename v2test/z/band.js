// ZOMBIES: the music. One player for the whole visit, and it never leaves off: it starts by itself where the browser lets it, else at your very first press of anything, and it plays on at the same spot
// through the menus, the lobby, the loading and a map's opening. When you land, the map's own score comes in on the next bar and this tune steps back. When the game is over it comes back.
// A map borrows its two sound players from here (give), so a browser that wants a press before it lets a page make noise only wants one, on the front page.
const Band = {
  mc: null, fc: null, ports: [],
  make() { if (this.mc || !LIVE) return this.mc; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return null; try { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } const a = this.mc = new A(); this.fc = new A(); this.out = a.createGain(); this.lead = a.createGain(); this.out.gain.value = this.loud(Cfg.mvol); this.lead.gain.value = 1; this.lead.connect(this.out); this.out.connect(a.destination); } catch (e) { this.mc = this.fc = null; } return this.mc; },
  loud: v => .85 * (v ?? .7), // the same loudness a map gives its own title tune
  // any press at all. A context that runs already doesn't mind
  wake() { if (!this.make()) return; for (const [a, on] of [[this.mc, Cfg.mus], [this.fc, Cfg.snd]]) if (on && a.state !== 'running' && a.state !== 'closed') try { const q = a.resume(); q && q.catch && q.catch(() => { }); } catch (e) { } },
  listen() { for (const e of ['keydown', 'pointerdown', 'pointerup', 'mousedown', 'touchend', 'click']) addEventListener(e, () => { this.wake(); Song.go(); }, { capture: true, passive: true }); },
  sleep() { if (this.mc && this.mc.state === 'running') this.mc.suspend(); },
  vol(v) { if (v === this.v || !this.mc) return; this.v = v; this.out.gain.setTargetAtTime(this.loud(v), this.mc.currentTime, .03); },
  // a sound player for a map: the same one, with a door of its own that closes when you leave
  give(kind) { if (!this.make()) return null; const a = kind === 'mus' ? this.mc : this.fc, door = a.createGain(), P = { a, door, L: [] }, fn = {}; door.connect(a.destination); this.ports.push(P);
    const keep = n => { if (P.L.push(n) > 400) P.L = P.L.filter((s, i) => s.loop || i > 200); return n; }; // short sounds end by themselves, loops have to be stopped when you leave
    return new Proxy(a, { get(t, k) { if (k === 'destination') return door; if (k === 'close') return () => Promise.resolve(); const v = t[k]; if (typeof v !== 'function') return v; return fn[k] ||= /^create(BufferSource|Oscillator|ConstantSource)$/.test(k) ? () => keep(t[k]()) : v.bind(t); }, set(t, k, v) { t[k] = v; return true; } }); },
  leave(s = .35) { const L = this.ports; this.ports = []; for (const { a, door } of L) try { door.gain.setTargetAtTime(0, a.currentTime, s / 3); } catch (e) { } setTimeout(() => { for (const { door, L: N } of L) { for (const n of N) try { n.stop(); } catch (e) { } try { door.disconnect(); } catch (e) { } } }, s * 1000 + 150); },
};
const Song = {
  id: '', cur: null, buf: {}, ld: {}, held: 0, lv: 1, wish: '', since: 0, tried: 0,
  // where an mp3 loop closes, its last 25 ms melt into what stands right before the first note: no tick
  heal(b, len) { const r = b.sampleRate, i = Math.round(.55 * r), m = Math.round((.55 + len) * r), n = Math.min(Math.round(.025 * r), i); if (m > b.length) return; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let k = 1; k <= n; k++) { const w = .5 + .5 * Math.cos(Math.PI * (k - 1) / n); d[m - k] += (d[i - k] - d[m - k]) * w; } } },
  async need(id) { if (this.buf[id] || this.ld[id] || !Band.make()) return; this.ld[id] = 1; try { const m = mapOf(id), r = await fetch(m.mus); if (!r.ok) throw Error(r.status); const d = await r.arrayBuffer(), b = await new Promise((ok, no) => { const p = Band.mc.decodeAudioData(d, ok, no); p && p.catch && p.catch(no); }); this.heal(b, m.len); this.buf[id] = b; this.ld[id] = 0; this.go(); } catch (e) { this.err = id + ': ' + (e && e.message || e); setTimeout(() => { this.ld[id] = 0; if (this.id === id) this.need(id); }, 4000); } },
  // make sure the tune that belongs here plays. The one before it goes on until the new one is ready
  go() { if (!LIVE) return; if (!Cfg.mus) { if (!Front.play) Band.sleep(); return; } if (!Band.make()) return; if (!this.id) this.id = MAPS[0].id; const c = this.cur; if (c && c.id === this.id && (c.s || this.held)) return; if (!this.buf[this.id]) { this.need(this.id); return; } if (this.held) { this.cur = { id: this.id, off: 0 }; return; } this.play(c && c.id === this.id ? c.off : 0); },
  pick(id) { if (id && id !== this.id) { this.id = id; this.go(); } },
  play(off, fade) { const a = Band.mc, m = mapOf(this.id), t = a.currentTime + .03, old = this.cur && this.cur.s ? this.cur : null, s = a.createBufferSource(), g = a.createGain(); if (old && !off) off = m.bar * 2; /* changing tunes: past its own quiet first notes, or there would be a hole */ s.buffer = this.buf[this.id]; s.loop = true; s.loopStart = .55; s.loopEnd = .55 + m.len; g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (fade || (old ? .9 : .2))); s.connect(g); g.connect(Band.lead); s.start(t, .55 + off); this.cur = { id: this.id, s, g, t0: t - off, off };
    if (old) { old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(1, t); old.g.gain.setTargetAtTime(0, t, .3); old.s.stop(t + 2); } for (const k in this.buf) if (k !== this.id) delete this.buf[k]; },
  // ---- what a map asks for ----
  // the next bar line of this tune at or after t
  bar(t) { const c = this.cur; if (!c || !c.s) return t; const b = mapOf(c.id).bar; return c.t0 + Math.ceil((t - c.t0) / b - 1e-6) * b; },
  level(v, tc = .25) { if (v === this.lv || !Band.mc) return; this.lv = v; const g = Band.lead.gain, n = Band.mc.currentTime, x = g.value; g.cancelScheduledValues(n); g.setValueAtTime(x, n); g.setTargetAtTime(v, n, tc); },
  // the map's own score takes over at t: this one steps back and keeps its place
  rest(tc = .5, at) { this.held = 1; const c = this.cur, a = Band.mc; if (!c || !c.s) return; const t = Math.max(at || 0, a.currentTime + .01), e = t + tc * 7, L = mapOf(c.id).len; c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(1, t); c.g.gain.setTargetAtTime(0, t, tc); c.s.stop(e); this.cur = { id: c.id, off: (((t - c.t0) % L) + L) % L, was: c }; },
  // and here it comes back, from the place where it left
  back(fade = 1.6) { const w = this.held; this.held = 0; this.lv = 0; this.level(1, .1); const c = this.cur; if (c && !c.s && w) { if (c.was) try { const n = Band.mc.currentTime; if (c.was.g.gain.value > .02) { c.was.g.gain.cancelScheduledValues(n); c.was.g.gain.setTargetAtTime(0, n, .1); } } catch (e) { } if (this.buf[this.id] && c.id === this.id) { this.play(c.off, fade); return; } } this.go(); },
  // ---- the front page, every picture: which tune belongs to what you are looking at. Moving along the maps doesn't switch until you stay on one for a moment
  tick(dt) { if (!Band.mc) return; Band.vol(Cfg.mvol); /* a press the browser took in a moment late */ if (Cfg.mus && Band.mc.state !== 'running' && (this.tried += dt) > .5) { this.tried = 0; try { if (navigator.userActivation && navigator.userActivation.hasBeenActive) Band.wake(); } catch (e) { } } const m = UI.menu === 'lobby' ? Lob.map : UI.menu === 'solo' ? Scene.pin : ''; if (m !== this.wish) { this.wish = m; this.since = 0; } else if (m && m !== this.id && (this.since += dt) > .35) this.pick(m); if (!Cfg.mus !== !!this.mute) { this.mute = !Cfg.mus; if (Cfg.mus) { Band.wake(); this.go(); } else Band.sleep(); } },
};
