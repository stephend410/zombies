// The maps. Each is a page of its own on this site: Favela at the site's address, Silent Night in the folder cabin/, Mars in mars/. This one file runs unchanged on all of them,
// right after online.js. A page says which map it is with globalThis.MAPID ('favela' if it says nothing). It adds the map choice to the menus, keeps everybody
// in a room on the host's map, and keeps the best round apart. The lobby server knows nothing of maps: every player's presence carries mp (the map they are on)
// and, while the host is changing it, mv (the map the room is going to).
if (typeof Web !== 'undefined' && !Vers.F.dir) { // a frozen older version has one map only and never sees this
  const LIST = {
    favela: { name: 'Favela', line: 'The Block at night', ver: '2.17', dir: '', pic: 'card-favela.jpg', c: ['#2a1a10', '#0b1626'] },
    cabin: { name: 'Silent Night', line: 'A log cabin on Christmas Eve', ver: '1.1a', dir: 'cabin/', pic: 'card-cabin.jpg', c: ['#3a2210', '#0a1a30'] },
    mars: { name: 'Mars', line: 'Wide open red ground, just run', ver: '1.4', dir: 'mars/', pic: 'card-mars.jpg', c: ['#5a2616', '#2a120c'] },
    train: { name: 'Wanted', line: 'A train at full speed', ver: '1.0', tag: 'New', dir: 'train/', pic: 'card-train.jpg', c: ['#5a2c12', '#24100a'] },
  };
  const id = LIST[globalThis.MAPID] ? globalThis.MAPID : 'favela', me = LIST[id], IDS = Object.keys(LIST), UP = '..' + '/', ROOT = me.dir ? UP : './';
  const box = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { if (v) sessionStorage.setItem(k, JSON.stringify(v)); else sessionStorage.removeItem(k); return true; } catch (e) { return false; } } }; // lives as long as this tab, and both maps can read it
  const Maps = globalThis.Maps = {
    LIST, id, me, mv: null, bye: null, NOTE: 'favela_move', HOPS: 'favela_hops',
    url(to, q = '') { return ROOT + LIST[to].dir + q; },
    // ---- leaving this page for the other one ----
    note(v) { return v === undefined ? box.get(this.NOTE) : box.set(this.NOTE, v && { ...v, t: Date.now() }); },
    go(to, o = {}) { // o: q what goes behind the address, line what the screen says, swap 1: the back button skips this page, note what the next page should do
      if (o.note) this.note({ to, ...o.note }); if (!Net.on) saveCfg(); const b = this.bye = { to, line: o.line || 'Opening', t: Date.now() }; Fresh.busy = 1; const u = this.url(to, o.q); if (o.swap) location.replace(u); else location.assign(u);
      setTimeout(() => { if (this.bye === b) this.stuck(o); }, 15000);
    },
    stuck(o) { this.bye = this.mv = null; Fresh.busy = 0; this.note(null); G.mode = 'menu'; UI.open('title'); UI.toast('The map didn\u2019t open. Check your internet and try again'); if (o && o.note && o.note.host) { UI.open('coop', true); Web.hostGo(); } }, // still the host: back into the same room, on the map we never left
    // let go of the line without saying goodbye: the server holds the seat (3 minutes), and the other page sits down in it again
    hang() { const w = Web.ws; Web.ws = null; Web.meet = null; clearTimeout(Web.meetT); Web.st = 'idle'; Room.busy = false; if (w) { w.onclose = w.onmessage = null; try { w.close(); } catch (e) { } } Net.leave(); },
    pick(to) { // a card was chosen
      if (this.bye) return; if (to === id) { UI.back(); return; } if (Net.on) { if (Net.isHost && !Net.playing) this.move(to); return; }
      const co = UI.stack.some(s => s[0] === 'coop'); this.go(to, { note: co ? { menu: 'coop' } : null });
    },
    // the host changes the map with friends in the room. First the word goes out, then the friends leave for the other page, then the host does, and takes the same room number along
    move(to) {
      const code = Web.code, t0 = Date.now(), k = Web.kept(), safe = k && k.code === code; let n = 0; this.mv = to; this.bye = { to, line: Net.inLobby().length ? 'Taking everybody along' : 'Your room number stays the same', t: t0 }; Net.push(true);
      const look = () => { if (this.mv !== to) return; const w = Date.now() - t0, here = Net.inLobby().filter(q => !Web.off.has(q.id) && q.mp).length; if (w < 3000 && (w < 300 || here)) { if (++n % 3 === 0) Net.push(true); setTimeout(look, 50); return; }
        const seat = Web.id + '.' + Web.key; this.bye = null; this.hang(); this.go(to, { swap: 1, line: 'Taking everybody along', note: { host: 1, code }, q: safe ? '' : '#room=' + code + '.' + seat }); }; setTimeout(look, 50);
    },
    // ---- a friend's side: the host is on another map, so go there and join the same room ----
    of(s) { if (!s) return null; const v = Vers.read(s); if (v && v.dir) return null; const q = s.mv || s.mp; return q === undefined ? 'favela' : LIST[q] ? q : '?'; }, // a page from before the maps says nothing: that is Favela
    hop(to, s) {
      const code = Web.code, was = Net.on, n = Date.now(), L = (box.get(this.HOPS) || []).filter(t => n - t < 40000), k = Web.seat(), nm = String(s.n || '').slice(0, 14) || (CREW.find(c => c.id === s.c) || CREW[0]).name;
      if (to === '?') { Web.end(); Net.leave(); Room.busy = false; G.mode = 'menu'; Vers.stale(Infinity, code); return; } // a map this page has never heard of: the page is old
      if (L.length > 5) { Web.end(); Net.leave(); Room.busy = false; G.mode = 'menu'; UI.open('title'); UI.open('coop', true); UI.open('code', true); Room.err = 'Couldn\u2019t follow the host. Refresh the page and try again'; return; } // never back and forth for ever
      L.push(n); box.set(this.HOPS, L); if (k && k.code === code) this.hang(); else { Web.end(); Net.leave(); } G.mode = 'menu';
      const line = was ? nm + ' changed the map to ' + LIST[to].name : 'Room ' + code + ' is on ' + LIST[to].name; this.go(to, { swap: 1, q: '?join=' + code, line, note: { say: line } });
    },
    // ---- arriving ----
    land() {
      let f = this.note(), h = /^#room=(\d{5})\.(\w+)\.(\w+)$/.exec((globalThis.location && location.hash) || ''); if (h) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } f = { to: id, host: 1, code: h[1], t: Date.now() }; Web.kept = () => ({ code: h[1], id: h[2], k: h[3] }); setTimeout(() => { delete Web.kept; Web.kept = kept0; }, 5000); }
      if (!f || f.to !== id || Date.now() - f.t > 180000) { if (f) this.note(null); return; } const k = f.host && Web.kept();
      setTimeout(() => { if (f.say) { this.note(null); UI.toast(f.say); } else if (f.menu === 'coop') { this.note(null); UI.open('title'); UI.open('coop', true); } else if (f.host) { if (!k || k.code !== f.code) { this.note(null); return; } this.back = f.code; UI.open('title'); UI.open('coop', true); Room.host(); } }, 60);
    },
    waiting() { return Net.inLobby().filter(q => q.mp !== id || Web.away(q.id)); },
    // ---- the pictures ----
    im: {}, img(k) { if (this.im[k] !== undefined || typeof Image === 'undefined') return this.im[k]; const i = this.im[k] = new Image(); i.src = ROOT + LIST[k].pic + (globalThis.FAVELA_V ? '?' + (Vers.F.mv || FAVELA_V) : ''); return i; },
    pic(k, x, y, w, h, dim) { const g = UI.g, u = UI.u, i = this.img(k), q = LIST[k]; g.save(); HU.cut(g, x, y, w, h, Math.min(8 * u, h * .06)); g.clip(); if (i && i.complete !== false && i.width) { const s = Math.max(w / i.width, h / i.height), W = i.width * s, H = i.height * s; g.drawImage(i, x + (w - W) / 2, y + (h - H) / 2, W, H); } else { const a = g.createLinearGradient(x, y, x, y + h); a.addColorStop(0, q.c[1]); a.addColorStop(1, q.c[0]); g.fillStyle = a; g.fillRect(x, y, w, h); } if (dim) { g.fillStyle = 'rgba(4,5,7,' + dim + ')'; g.fillRect(x, y, w, h); } g.restore(); },
    // the numbers in the list are the ones on the pages themselves, read when somebody looks
    vers() { if (this.lk || typeof process !== 'undefined' || typeof fetch === 'undefined') return; this.lk = 1; me.ver = globalThis.FAVELA_NAME || me.ver; for (const k of IDS) if (k !== id) fetch(this.url(k), { cache: 'no-store' }).then(r => r.text()).then(h => { const m = /FAVELA_NAME="([\w.]{1,8})"/.exec(h); if (m) LIST[k].ver = m[1]; }).catch(() => { }); },
    // once somebody looks at the maps, the other page's files are fetched quietly, so going there is quick
    async warm(to) { if (this.hot || typeof process !== 'undefined' || typeof fetch === 'undefined') return; this.hot = 1; try { const b = this.url(to), h = await (await fetch(b)).text(); for (const m of h.matchAll(/<script src="([\w.]+(?:\?\w+)?)"/g)) { if (this.bye) return; await (await fetch(b + m[1])).arrayBuffer(); } } catch (e) { } },
    cards() {
      const U = UI, g = U.g, u = U.u, W = U.W, H = U.H, touch = In.mode === 'touch', room = Net.on, co = U.stack.some(s => s[0] === 'coop'); U.items = U.def(); U.hits = []; U.bk = null; U.sld = null; U.sel = clamp(U.sel, 0, U.items.length - 1); this.vers(); this.warm(IDS.find(k => k !== id));
      g.fillStyle = 'rgba(5,7,9,.93)'; g.fillRect(0, 0, W, H); const L = U.sa.l + 50 * u, R = W - U.sa.r - 50 * u, T = U.sa.t + 40 * u, by = H - U.sa.b - 40 * u; U.tx('Pick a map', L, T + 8 * u, 44, INK, 'left', 1); U.tx(room ? 'Everybody in the room comes along. The room number stays the same.' : 'Your name, crew, guns and settings are the same on every map.', L, T + 46 * u, 19, GOLD, 'left', 0, R - L);
      const top = T + 82 * u, bot = by - 44 * u, n = IDS.length, gap = 28 * u, tall = H > W * 1.1, foot = 92 * u; let w = tall ? R - L : (R - L - gap * (n - 1)) / n; const hMax = tall ? (bot - top - gap * (n - 1)) / n : bot - top; w = Math.min(w, (hMax - foot) * 16 / 9); const ph = w * 9 / 16, h = ph + foot, x0 = tall ? L + (R - L - w) / 2 : L + (R - L - w * n - gap * (n - 1)) / 2, y0 = tall ? top : top + Math.max(0, (bot - top - h) * .4);
      U.items.forEach((q, i) => { const k = q.map, M = LIST[k], x = x0 + (tall ? 0 : i * (w + gap)), y = y0 + (tall ? i * (h + gap) : 0), on = i === U.sel && !touch, here = k === id, svr = !room && typeof Save !== 'undefined' ? Save.peek(co ? 'co' : 'solo', k) : 0; if (on) U.rr(x - 7 * u, y - 7 * u, w + 14 * u, h + 14 * u, 12 * u, '#e8ae2e'); U.rr(x, y, w, h, 12 * u, on ? '#e8ae2e' : TEAL); this.pic(k, x, y, w, ph, on || touch ? 0 : .18);
        const c = on ? '#17120c' : INK, tag = (t, X, right, bg, fg) => { g.font = '600 ' + 18 * u + 'px ' + FONT_T; const tw = g.measureText(t).width + 24 * u; U.rr(right ? X - tw : X, y + 14 * u, tw, 32 * u, 6 * u, bg); U.tx(t, (right ? X - tw : X) + tw / 2, y + 31 * u, 18, fg, 'center', 0, 0, 0); };
        if (M.tag) tag(M.tag, x + w - 14 * u, 1, 'rgba(210,64,44,.94)', INK); if (here) tag('You are here', x + 14 * u, 0, 'rgba(6,8,10,.84)', GOLD); U.tx(M.name, x + 20 * u, y + ph + 32 * u, 36, c, 'left', 1, w - (M.ver ? 100 : 40) * u, 0); if (M.ver) U.tx(M.ver, x + w - 20 * u, y + ph + 32 * u, 22, on ? '#2a2013' : GOLD, 'right', 0, 70 * u, 0); U.tx(svr ? 'Your saved game is here, round ' + svr : M.line, x + 20 * u, y + ph + 68 * u, 20, on ? '#2a2013' : 'rgba(243,233,210,.86)', 'left', 0, w - 40 * u, 0); U.hits.push({ i, x, y, w, h }); });
      if (touch) { U.rr(L, by - 24 * u, 130 * u, 48 * u, 12 * u, TEAL); U.tx('Back', L + 65 * u, by, 23, INK, 'center', 1, 0, 0); U.bk = { x: L, y: by - 24 * u, w: 130 * u, h: 48 * u }; } else if (In.mode === 'pad') { U.glyphRaw('A', L + 14 * u, by, 14 * u); U.tx('Go there', L + 36 * u, by, 18); U.glyphRaw('B', L + 130 * u, by, 14 * u); U.tx('Back', L + 152 * u, by, 18); } else U.tx('Arrows and Enter, or click a map. Esc to go back', L, by, 18, 'rgba(233,228,216,.8)');
    },
    veil() { const U = UI, g = U.g, u = U.u, W = U.W, H = U.H, b = this.bye, M = LIST[b.to]; g.fillStyle = '#07090b'; g.fillRect(0, 0, W, H); this.pic(b.to, -9 * u, -9 * u, W + 18 * u, H + 18 * u, .5); U.tx(M.name, W / 2, H * .46, 104, INK, 'center', 1, W * .86); U.tx(b.line, W / 2, H * .46 + 84 * u, 27, GOLD, 'center', 0, W * .86); },
  };
  const kept0 = Web.kept;
  // ---- one set of settings, a best round for each map. In the saved settings Favela's stay under their old names (best, egg), another map's are best_cabin and so on ----
  { const PER = ['best', 'egg'], nm = (k, m) => m === 'favela' ? k : k + '_' + m, read = () => { try { const d = JSON.parse(localStorage.getItem(CFGKEY)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }, far = {};
    for (const m of IDS) if (m !== id) for (const k of PER) far[nm(k, m)] = +Cfg[nm(k, m)] || 0; if (id !== 'favela') for (const k of PER) { const v = +Cfg[nm(k, id)] || 0; if (v || k === 'best') Cfg[k] = v; else delete Cfg[k]; }
    Object.defineProperty(Cfg, 'toJSON', { configurable: true, value() { const o = { ...this }, d = read(); for (const k of PER) if (id !== 'favela') { o[nm(k, id)] = +this[k] || 0; delete o[k]; } for (const q in far) { const v = Math.max(far[q], +d[q] || 0); if (v || q === 'best') o[q] = v; else delete o[q]; } if (Net.cw0) o.crew = Net.cw0; return o; } }); // cw0: your own pick, while a room lends you another face
    // the other map was open in another tab, or this page comes back from the browser's memory: take over what was changed there
    Maps.again = () => { if (G.mode !== 'menu' || Net.on) return; const d = read(), v0 = { ...Cfg }; if (!d.bind) return; for (const k in d) if (!PER.includes(k)) Cfg[k] = d[k]; for (const k of PER) { const v = Math.max(+d[nm(k, id)] || 0, +v0[k] || 0); if (v || k === 'best') Cfg[k] = v; } try { if (Cfg.crew !== v0.crew) View.setCrew(Cfg.crew); if (Cfg.vol !== v0.vol) Snd.setVol(Cfg.vol); if (Cfg.snd !== v0.snd) Snd.toggle(); if (Cfg.mvol !== v0.mvol) Mus.vol(); if (Cfg.mus !== v0.mus) Mus.toggle(); if (Cfg.quality !== v0.quality) Main.quality(); } catch (e) { } };
    if (typeof addEventListener === 'function') { addEventListener('storage', e => { if (e.key === CFGKEY) Maps.again(); }); addEventListener('pageshow', e => { if (!e || !e.persisted) return; const b = Maps.bye; Maps.bye = Maps.mv = null; Fresh.busy = 0; Maps.again(); if (b) UI.open('title'); }); }
  }
  // the finished bodies are kept in the browser, and each page used to throw the other one's away. Under one name they share them, and changing the map saves that work
  if (typeof MeshBank !== 'undefined' && Vers.F.mv) { const o0 = MeshBank.open; MeshBank.open = function () { const v = globalThis.FAVELA_V; globalThis.FAVELA_V = Vers.F.mv; try { return o0.call(this); } finally { globalThis.FAVELA_V = v; } }; }
  // ---- the lines out and in ----
  { const pr = Web.presence, on = Web.on, fg = Fresh.go, vu = Vers.url, i0 = Net.init, r0 = Net.recv, told = {};
    Web.presence = function (s) { s.mp = id; if (Maps.mv) s.mv = Maps.mv; else delete s.mv; return pr.call(this, s); };
    Web.on = function (m, first) {
      if (Maps.mv && (m.t === 'off' || m.t === 'out')) { this.off.add(m.i); return; } // friends setting off for the other map are not lost
      if (m.t === 'p' && (m.i === this.meet || (Net.on && !Net.isHost && m.i === Net.hostId))) { const to = Maps.of(m.s); if (to && to !== id) { Maps.hop(to, m.s); return; } if (m.s && m.s.mv) m = { ...m, s: { ...m.s, vb: 0, vr: '' } }; } // on the way here from the other page, whose build number says nothing about this one
      if (m.t === 'hi' && Maps.back) { Maps.note(null); if (m.code !== Maps.back) setTimeout(() => UI.toast('The old room closed. Here is a new number'), 0); Maps.back = null; } on.call(this, m, first);
    };
    Fresh.go = l => { if (!Maps.bye) fg(l); }; if (me.dir) Vers.url = function (dir, q = '') { return dir ? UP + dir + '/' + q : vu.call(this, dir, q); }; // the old versions' folders sit beside this one
    Net.init = async function () { const r = await i0.call(this); Maps.land(); return r; };
    // somebody in the room with a page that knows no maps can't be here with us. They are left out, and the host is told why
    Net.recv = function (id2, s, ...a) { const lost = s && s.mp === undefined && id !== 'favela'; const at = this.isHost ? this.me : this.hostId; if (lost && this.on && at && s.j === at) { s = { ...s, j: 0 }; const n = Date.now(); if (this.isHost && !(n - told[id2] < 12000)) { told[id2] = n; UI.toast((String(s.n || '').slice(0, 14) || 'A teammate') + '\u2019s page doesn\u2019t have this map. Ask them to refresh it'); } } r0.call(this, id2, s, ...a); const q = this.ps.get(id2); if (q && s) q.mp = s.mp; };
  }
  // ---- the menus ----
  { const def = UI.def, menus = UI.menus, nav = UI.nav, tap = UI.tap, draw = UI.draw, open = () => { UI.open('maps', true); UI.sel = IDS.indexOf(id); };
    UI.def = function () {
      const m = this.menu; if (m === 'maps') return IDS.map(k => ({ t: LIST[k].name, map: k, f: () => Maps.pick(k) })); const l = def.call(this); if (!Array.isArray(l)) return l;
      if (m === 'title') { const i = l.findIndex(q => q.t === 'Co-op'); l.splice(i < 0 ? 1 : i + 1, 0, { t: 'Map: ' + me.name, f: open }); Maps.img(id); }
      if (m === 'coop' && Net.avail) l.splice(2, 0, { t: 'Map: ' + me.name, sub: 'Pick the map you want to host', d: Room.busy, f: open });
      if (m === 'lobby') { const L = Maps.waiting(), one = L.length === 1 ? L[0].name + ' is' : L.length + ' teammates are'; if (Net.isHost && !(typeof Save !== 'undefined' && Save.room)) { const i = l.findIndex(q => /^Send an invite/.test(q.t)); l.splice(i < 0 ? 1 : i + 1, 0, { t: 'Change map', sub: Net.inLobby().length ? 'Everybody in the room comes along' : 'The room number stays the same', f: open }); if (L.length) l[0].sub = one + ' still loading. They can drop in'; } else if (l[0] && l[0].d && Web.away(Net.hostId)) l[0].sub = 'They are still loading the map'; }
      return l;
    };
    UI.menus = function (dt) { if (Maps.bye) { this.items = []; this.hits = []; this.bk = null; return; } if (this.menu === 'maps') { Maps.cards(); return; } menus.call(this, dt); if (this.menu !== 'lobby') return;
      const u = this.u, X = this.W / 2 + 270 * u, sg = typeof Save !== 'undefined' && (Net.isHost ? Save.room : Save.sv), Y = this.H * .40 - (sg ? 148 : 120) * u, th = Math.min(118 * u, Y - this.sa.t - 66 * u), w = th * 16 / 9; if (th > 60 * u) { Maps.pic(id, X - w / 2, Y - 50 * u - th, w, th); } if (!sg) this.tx('Map: ' + me.name, X, Y - 24 * u, 30, INK, 'center', 1, 420 * u); };
    UI.draw = function (dt) { draw.call(this, dt); if (Maps.bye) Maps.veil(); };
    UI.nav = function () { if (Maps.bye) return; if (this.menu !== 'maps') return nav.call(this); if (this.t - (this.at || 0) < .22) return; const n = In.nav, N = IDS.length; if (n.left || n.up || n.right || n.down) { this.sel = (this.sel + (n.right || n.down ? 1 : N - 1)) % N; Snd.play('ui'); } if (n.ok) { Snd.play('ok'); const q = this.items[this.sel]; if (q) q.f(); } else if (n.back) this.back(); };
    UI.tap = function (x, y) { if (Maps.bye) return; tap.call(this, x, y); };
  }
}
