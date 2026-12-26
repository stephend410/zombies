// Pause for everybody. In co-op one press stops the whole hill: nobody ticks, on any screen, so nothing runs out and nothing moves. Anybody can start it again, with three seconds' warning.
// The host decides whether the game stands still and says so in every update; a guest only asks. Your own gun menus stop nobody.
const PZT = 3000; // the count back in
const Pz = {
  st: 0, id: null, nm: '', end: 0, want: 0, wT: 0, under: null, left: 0, sec: 0, // st: 0 running, 1 standing still, 2 counting back in
  live() { return Net.on && Net.playing && !!G.P && !G.over && G.mode !== 'menu'; },
  cold() { return this.st > 0 && this.live(); },
  who(id) { if (String(id) === String(Net.me)) return HU.myName(); const q = Net.ps.get(id); return q ? cleanName(HU.nameOf(q)) || 'a teammate' : ''; },
  mine() { return String(this.id) === String(Net.me); },
  // anybody asks, the host does it. Your own screen stops at once, without waiting for the answer
  ask(on) { if (!this.live()) return; if (Net.isHost) { this.put(on, Net.me); return; } Net.ev('pz', on ? 1 : 0); this.want = on ? 1 : 2; this.wT = performance.now() + 1500; if (on) this.go(1, Net.me, this.who(Net.me)); },
  put(on, id) { if (typeof Save !== 'undefined' && Save.busy) return; if (on) { if (this.st === 1) return; this.go(1, id, this.who(id)); } else { if (this.st !== 1) return; if (Net.count()) { this.go(2, id, this.who(id)); this.end = performance.now() + PZT; } else this.go(0); } Net.push(true); },
  go(st, id, nm) {
    const o = this.st; this.st = st; this.sec = 0; if (st) { this.id = id; this.nm = nm || this.nm; }
    if (st === 1) { this.left = 0; if (HU.intro) HU.land(); if (!o) this.under = G.mode === 'pause' && UI.menu && UI.menu !== 'pause' ? { m: UI.menu, s: UI.sel, k: UI.stack } : null; if (UI.menu !== 'saving' && (UI.menu !== 'pause' || G.mode !== 'pause')) { UI.open('pause'); if (typeof document !== 'undefined' && document.exitPointerLock) document.exitPointerLock(); } G.mode = 'pause'; if (o !== 1) Snd.play('ui'); Feel.hush && Feel.hush(); this.wake(1); }
    else if (st === 2) { In.capture = null; UI.menu = null; UI.stack = []; UI.peek = null; this.ct = UI.t; saveCfg(); }
    else { const b = this.under; this.under = null; this.wake(0); if (b && G.mode === 'pause') { UI.menu = b.m; UI.sel = b.s; UI.stack = b.k; UI.at = UI.t; } else if (G.mode === 'pause') { G.mode = 'play'; UI.menu = null; } In.p = {}; }
  },
  clear() { this.st = 0; this.under = null; this.wT = 0; this.wake(0); if (G.mode === 'pause' && !UI.menu && G.P) G.mode = 'play'; },
  // what the host says, on a guest's screen
  from(p) { const now = performance.now(), v = Array.isArray(p) ? clamp(p[0] | 0, 0, 2) : 0; if (now < this.wT && (this.want === 1 ? v !== 1 : v === 1)) return; this.wT = 0; if (v === 2) { const e = now + clamp(+p[2] || 0, 0, PZT); if (this.st !== 2 || Math.abs(e - this.end) > 250) this.end = e; } if (v !== this.st) { if (v || this.st) this.go(v, p && p[1], p && cleanName(p[3])); } else if (v === 1 && p[1] !== this.id) { this.id = p[1]; this.nm = cleanName(p[3]) || this.nm; } this.left = v === 1 && p[4] ? 1 : 0; },
  out() { return this.st ? [this.st, this.id, this.st === 2 ? Math.max(0, Math.round(this.end - performance.now())) : 0, this.nm, this.left] : 0; },
  tick() { if (!this.st) return; if (!this.live()) { this.clear(); return; } const now = performance.now(); if (this.st === 2) { const n = Math.ceil((this.end - now) / 1000); if (n > 0 && n !== this.sec) { this.sec = n; Snd.play('tick'); } if (Net.isHost && now >= this.end) { this.go(0); Net.push(true); } return; } if (Net.isHost && !this.mine() && !Net.ps.has(this.id)) this.left = 1; if (now > (this.wkT || 0)) this.wake(1); },
  // an iPad that goes to sleep drops out of the room after a few minutes, so the screen stays on while the game stands still
  wake(on) { this.wkT = performance.now() + 5000; try { const n = navigator; if (!on) { const l = this.wl; this.wl = null; if (l) l.release().catch(() => { }); return; } if (this.wl || this.wlB || !n.wakeLock || document.hidden) return; this.wlB = 1; n.wakeLock.request('screen').then(l => { this.wlB = 0; if (!this.st) { l.release().catch(() => { }); return; } this.wl = l; l.addEventListener('release', () => { if (this.wl === l) this.wl = null; }); }, () => { this.wlB = 0; }); } catch (e) { this.wlB = 0; } },
  // the host can't answer: say so on the pause screen, or the button looks broken
  deaf() { return typeof Web !== 'undefined' && (Web.st === 'lost' ? 'Your connection dropped. Trying again' : !Net.isHost && Web.away(Net.hostId) ? 'Waiting for the host to come back' : ''); },
};
{ const pa = G.pause, re = G.resume, tk = G.tick, hu = G.hurt, fr = Net.frame, pu = Net.push, rc = Net.recv, hd = Net.handle, lv = Net.leave, df = UI.def, mn = UI.menus, nv = UI.nav, dw = UI.draw;
  Object.assign(G, {
    pause() { const o = this.mode; pa.call(this); if (o === 'play' && this.mode === 'pause' && UI.menu === 'pause' && Pz.live()) Pz.ask(1); },
    resume() { if (Pz.cold()) { if (Pz.st === 1) Pz.ask(0); return; } re.call(this); },
    tick(dt) { if (Pz.cold()) return; tk.call(this, dt); },
    hurt(...a) { if (Pz.cold() || this.tabAway) return; return hu.apply(this, a); },
  });
  Object.assign(Net, {
    frame(dt) { fr.call(this, dt); Pz.tick(); },
    push(f) { const r = this.room; if (!r) return pu.call(this, f); this.room = { presence: s => { s.pz = this.on && this.isHost && this.playing ? Pz.out() : 0; return r.presence(s); } }; try { return pu.call(this, f); } finally { this.room = r; } },
    recv(id, s, ...a) { rc.call(this, id, s, ...a); if (s && this.on && !this.isHost && id === this.hostId && this.playing && s.pl === 1 && G.P && !G.over) Pz.from(s.pz); },
    handle(q, k, d) { if (k === 'pz') { if (this.isHost && this.playing && q.inG && Pz.live()) Pz.put(!!d, q.id); return; } hd.call(this, q, k, d); },
    leave(...a) { Pz.clear(); return lv.apply(this, a); },
  });
  UI.def = function () { const L = df.call(this); if (this.menu !== 'pause' || !Net.on || !Array.isArray(L)) return L; const q = L.find(q => q.t === 'Quit to title'), r = L.find(q => q.t === 'Resume'); if (q) { q.t = 'Leave game'; q.sub = Net.isHost && Net.count() ? 'You host this one: it ends for everybody' : Net.count() ? 'The others play on' : undefined; } if (r && Pz.cold() && Net.count()) { r.sub = 'For everybody, after a count of three'; r.big = 0; } return L; };
  UI.menus = function (dt) { if (this.menu !== 'pause' || !Pz.cold()) { mn.call(this, dt); return; } const p = this.panel, T = 'Paused by ' + (Pz.mine() ? 'you' : Pz.nm), had = Object.prototype.hasOwnProperty.call(this, 'panel'); this.panel = (t, w) => p.call(this, t === 'Paused' ? T : t, w); try { mn.call(this, dt); } finally { if (had) this.panel = p; else delete this.panel; }
    const u = this.u, x = this.sa.l + 56 * u, f = Pz.deaf(); this.tx(f || (Pz.left && !Pz.mine() ? Pz.nm + ' has left. Anyone can go on' : 'The game stands still for everybody'), x, this.sa.t + 107 * u, 18, f ? GOLD : 'rgba(243,233,210,.82)', 'left', 0, 350 * u); };
  UI.nav = function () { if (Pz.st === 2 && Pz.cold()) { if (this.t - (Pz.ct || 0) > .3 && (In.p.pause || In.nav.start)) Pz.ask(1); return; } nv.call(this); };
  UI.draw = function (dt) { dw.call(this, dt); if (Pz.st !== 2 || !Pz.cold()) return; const u = this.u, W = this.W, H = this.H, l = Math.max(0, Pz.end - performance.now()) / 1000, n = clamp(Math.ceil(l), 1, 3), k = 1 - (n - l), a = clamp(k * 5, 0, 1), y = H * .34; const g = this.g, r = 150 * u, gr = g.createRadialGradient(W / 2, y, 0, W / 2, y, r * 1.7); gr.addColorStop(0, 'rgba(6,8,10,.72)'); gr.addColorStop(1, 'rgba(6,8,10,0)'); g.fillStyle = gr; g.fillRect(W / 2 - r * 1.7, y - r * 1.7, r * 3.4, r * 3.4); this.arc(W / 2, y, r * .80, clamp(k, 0, 1), GOLD, 7 * u); g.globalAlpha = .35 + .65 * a; this.tx(String(n), W / 2, y + 4 * u, 150 + 40 * (1 - a), INK, 'center', 1); g.globalAlpha = 1; this.tx('Get ready', W / 2, y + r * 1.12, 30, INK, 'center', 1); if (Pz.nm) this.tx((Pz.mine() ? 'You' : Pz.nm) + ' started it again', W / 2, y + r * 1.12 + 34 * u, 20, 'rgba(243,233,210,.85)', 'center', 0, W * .6); };
}
