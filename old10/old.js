// Added when this old version was put on its own web page: solo only, a way back to the newest version, and its own number on the menu. Nothing in the game itself is changed.
const Old = { n: '1.0', name: 'the original alpha', to: '2.01', url: '../',
  go() { UI.toast('Opening'); location.assign(this.url); },
  // the newest version's number, read from its own list, so the button stays right when another one comes out
  async look() { try { const r = await fetch('../versions.js?' + Date.now(), { cache: 'no-store' }); const m = r.ok && /^\s*\{ n: '(\d+\.\d+)', dir: ''/m.exec(await r.text()); if (m) this.to = m[1]; } catch (e) { } } };
{ const def = UI.def, menus = UI.menus;
  UI.def = function () { const l = def.call(this); if (this.menu === 'title') l.push({ t: 'Back to ' + Old.to, side: 1, f: () => Old.go() }); return l; };
  UI.menus = function (dt) { const m = this.menu; menus.call(this, dt); if (m !== 'title' || this.menu !== m) return; const i = this.items.findIndex(q => q.side); if (i < 0) return; const u = this.u, w = 250 * u, h = 58 * u, x = this.W - this.sa.r - 24 * u - w, y = this.sa.t + 22 * u;
    this.rr(x, y, w, h, 12 * u, i === this.sel && In.mode !== 'touch' ? CORAL : TEAL); this.tx(this.items[i].t, x + w / 2, y + h / 2 + u, 25, INK, 'center', 1, w - 24 * u); this.tx('You are on ' + Old.n + ', ' + Old.name, x + w, y + h + 20 * u, 19, GOLD, 'right'); this.hits.push({ i, x: x - 8 * u, y: y - 8 * u, w: w + 16 * u, h: h + 16 * u }); };
  if (globalThis.fetch && typeof process === 'undefined') Old.look(); }
