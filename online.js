// The version on its own website: co-op by lobby number, with no sign-in. Replaces only how players find each other; the game underneath is the same.
const Web = {
  ws: null, code: '', id: '', key: '', st: 'idle', tries: 0, lostAt: 0, off: new Set(), seen: new Map(), WS: globalThis.WebSocket,
  base: (globalThis.FAVELA_LOBBY || (globalThis.location ? location.origin : '')).replace(/^http/, 'ws'), // where the lobby server is: this site, unless config.js names another
  url(p) { return this.base + '/lobby/' + p; },
  open(path, first) { const ws = this.ws = new this.WS(this.url(path)); let hi = false; const slow = setTimeout(() => { if (!hi && ws === this.ws) ws.close(); }, 7000);
    ws.onmessage = e => { if (ws !== this.ws) return; let m; try { m = JSON.parse(e.data); } catch (_) { return; } if (m.t === 'hi') { hi = true; clearTimeout(slow); } this.on(m, first); };
    ws.onclose = e => { clearTimeout(slow); if (ws !== this.ws) return; this.ws = null; if (e && e.code === 4001) { this.st = 'idle'; Net.leave('This room is open in another tab'); return; } if (this.st === 'live' || this.st === 'lost') this.lost(); else if (this.st === 'try') { this.st = 'idle'; Room.busy = false; Room.err = Room.err || 'Can\u2019t reach the game server. Check your internet and try again'; } }; ws.onerror = () => { }; },
  start(path) { this.end(1); Room.err = ''; this.st = 'try', Room.busy = true; this.open(path, 1); },
  // a refresh keeps the room and its number
  keep(v) { try { if (v) sessionStorage.setItem('favela_room', JSON.stringify(v)); else sessionStorage.removeItem('favela_room'); } catch (e) { } }, kept() { try { return JSON.parse(sessionStorage.getItem('favela_room')); } catch (e) { return null; } },
  hostGo() { const k = this.kept(); this.again = !!(k && k.code); this.start(k && k.code ? k.code + '?id=' + k.id + '&k=' + k.k : 'new'); },
  // back from another app: the old line is usually dead without saying so, so open a fresh one at once
  awake() { const n = Date.now(), gone = this.hidAt ? n - this.hidAt : 0; this.hidAt = 0; if (this.st === 'live' && gone > 5000 && this.ws) { const w = this.ws; this.ws = null; try { w.onclose = null; w.close(); } catch (e) { } this.st = 'lost'; } if (this.st === 'lost') { this.lostAt = n; this.tries = 0; if (!this.ws) this.open(this.code + '?id=' + this.id + '&k=' + this.key); } },
  lost() { const now = Date.now(); if (this.st !== 'lost') { this.st = 'lost'; this.lostAt = now; this.tries = 0; } if (now - this.lostAt > 170000 && !(typeof document !== 'undefined' && document.hidden)) { this.stop('Lost the connection to the lobby'); return; } setTimeout(() => { if (this.st === 'lost' && !this.ws) this.open(this.code + '?id=' + this.id + '&k=' + this.key); }, Math.min(3000, 250 * 2 ** this.tries++)); },
  on(m, first) {
    if (m.t === 'hi') { const back = this.st === 'lost'; this.st = 'live'; Room.busy = false; this.again = false; if (m.host === m.id) this.keep({ code: m.code, id: m.id, k: m.k }); this.code = Room.code = m.code; this.id = m.id; this.key = m.k; this.off = new Set(m.off); Net.me = m.id; Net.avail = true; if (back) { for (const id of [...Net.ps.keys()]) if (!m.here.includes(id)) this.gone(id); UI.toast('Connected again'); Net.push(true); } else if (m.host === m.id) { Net.host(); UI.open('lobby'); } else { Net.join(m.host); UI.open('lobby'); } void first; }
    else if (m.t === 'no') { const why = { none: 'No lobby has that number. Check it, and ask your friend to keep the game open', full: 'That lobby is full. It holds 4 players', gone: 'The lobby closed while you were away' }[m.why] || 'That didn\u2019t work. Try again'; if (this.again) { this.again = false; this.keep(null); this.ws = null; this.start('new'); return; } if (this.st === 'lost') { const again = Net.isHost && !Net.playing; this.stop(why); if (again) { UI.open('coop'); this.start('new'); UI.toast('That room closed. Here is a new number'); return; } } else { this.st = 'idle'; Room.busy = false; Room.err = why; Snd.play('no'); } this.ws = null; }
    else if (m.t === 'p') { this.off.delete(m.i); this.seen.set(m.i, performance.now()); Net.peers({ peers: [{ peer: m.i, kind: 'viewer', by: null, presence: m.s }], left: [] }); }
    else if (m.t === 'off') { this.off.add(m.i); const q = Net.ps.get(m.i); if (q && q.inG) UI.toast(q.name + ' lost connection. Holding their spot'); }
    else if (m.t === 'back') { this.off.delete(m.i); const q = Net.ps.get(m.i); if (q && q.inG) UI.toast(q.name + ' is back'); }
    else if (m.t === 'out') this.gone(m.i);
  },
  gone(id) { this.off.delete(id); this.seen.delete(id); const h = id === Net.hostId; Net.peers({ peers: [], left: [{ peer: id }] }); if (h) this.end(); },
  away(id) { return this.off.has(id) || performance.now() - (this.seen.get(id) || performance.now()) > 3500; },
  end(quiet) { const w = this.ws; this.ws = null; this.st = 'idle'; this.code = ''; this.id = ''; this.off.clear(); this.seen.clear(); Net.ps.clear(); if (w) { if (w.readyState === 1) this.keep(null); try { if (w.readyState === 1) w.send('x'); w.close(); } catch (e) { } } void quiet; },
  stop(why) { this.end(); Net.leave(why); if (!Net.on && UI.menu === 'lobby') UI.open('title'); },
  presence(s) { const w = this.ws; if (this.st !== 'live' || !w || w.readyState !== 1 || w.bufferedAmount > 12000) return false; w.send('p' + JSON.stringify(s)); return true; },
  link() { return location.origin + location.pathname.replace(/index\.html$/, '') + '?join=' + this.code; },
  share() { const t = 'Play Favela with me. Lobby number ' + this.code, u = this.link(); const f = () => { try { if (navigator.share) navigator.share({ title: 'Favela', text: t, url: u }).catch(() => { }); else navigator.clipboard.writeText(u).then(() => UI.toast('Invite link copied'), () => UI.toast(u)); } catch (e) { UI.toast(u); } }; if (In.mode === 'touch') In.fs = f; else f(); },
};
// a dropped line can't cost anyone the game: nothing hurts you until you are connected again. And the friend's own screen counts down to the next round.
{ const hurt = G.hurt, tick = G.tick; G.hurt = function (...a) { if (Net.on && Web.st === 'lost') return; return hurt.apply(this, a); };
  G.tick = function (dt) { if (Net.on && !this.host) { if (this.zs.length || this.left > 0) { this.wait = 0; this.fought = this.round; } else if (this.fought === this.round && this.round) { this.fought = -1; this.wait = this.round % 5 ? 10 : 40; } else if (this.wait > 0) this.wait = Math.max(this.round ? .01 : 0, this.wait - dt); } return tick.call(this, dt); }; }
{ const push = Net.push, leave = Net.leave, others = Net.others, hud = UI.hud;
  Object.assign(Room, { host() { Web.hostGo(); }, go() { if (this.num.length === 5 && Web.st !== 'try') Web.start(this.num); }, cancel() { this.busy = false; Web.end(); }, extra: { t: 'Send an invite link', f: () => Web.share() }, how: 'One of you hosts and reads out the number. The other opens this same page and types it in. No sign-in. You share the zombies. Points, guns and gum are your own.' });
  Object.assign(Net, {
    async init() { this.room = { presence: s => { Web.presence(s); return Promise.resolve(); } }; this.avail = true; this.status = 'Ready'; const j = /[?&]join=(\d{5})\b/.exec(location.search || ''); if (j) { Room.num = j[1]; UI.open('title'); setTimeout(() => { UI.open('coop', true); UI.open('code', true); Room.go(); }, 60); } },
    // hold on to things that happened while the line was down or backed up, so doors, parts and points still arrive
    push(force) { const w = Web.ws, now = performance.now(); if (!this.on) { this.last = now; return; } if (Web.st !== 'live' || !w || w.readyState !== 1 || w.bufferedAmount > 12000) { this.last = now; if (this.ev_.length > 60) this.ev_ = this.ev_.filter(e => e[1] !== 'hit' && e[1] !== 'snd' && e[1] !== 'rise').slice(-60); for (const e of this.ev_) if (!e.sent) e.t = now; return; } for (const e of this.ev_) if (!e.sent) e.t = now; push.call(this, force); },
    leave(why) { leave.call(this, why); if (Web.st !== 'idle') Web.end(); },
    others() { return others.call(this).filter(q => !Web.away(q.id)); },
    hosts() { return []; },
  });
  UI.hud = function (dt) { hud.call(this, dt); if (!Net.on || G.over) return; const u = this.u, x = this.W / 2, y = this.H * .36; let a = '', b = ''; if (Web.st === 'lost') { a = 'Reconnecting'; b = 'Your connection dropped. Trying again'; } else if (!Net.isHost && Web.away(Net.hostId)) { a = 'Waiting for the host'; b = 'Their connection dropped or their screen is off. Nothing can hurt you'; } if (!a) return; this.rr(x - 250 * u, y - 40 * u, 500 * u, 84 * u, 14 * u, 'rgba(6,8,10,.82)'); this.tx(a, x, y - 12 * u, 30, GOLD, 'center', 1); this.tx(b, x, y + 20 * u, 19, INK, 'center', 0, 470 * u); };
}
if (typeof document !== 'undefined' && document.addEventListener) { document.addEventListener('visibilitychange', () => { if (document.hidden) Web.hidAt = Date.now(); else Web.awake(); }); addEventListener('pageshow', () => { if (Web.hidAt) Web.awake(); }); addEventListener('online', () => Web.awake()); }
