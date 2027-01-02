// Everybody's shield, on everybody's screen: a small shield beside each teammate's name that empties as it takes hits, and a short word when one breaks. Your own: a ring round the Shield button on a touch screen; with a controller or keys the cap at the bottom has always had one.
const SHM = { at: {}, had: 0, // at: id of a teammate -> when theirs broke
  // the picture: v 0 to 1 is how much is left, -1 broken
  pic(g, x, y, r, v, up) { g.save(); g.translate(x, y); const p = () => { g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .5, -r * .72, r * .86, -r * .72); g.lineTo(r * .86, r * .05); g.quadraticCurveTo(r * .80, r * .72, 0, r * 1.06); g.quadraticCurveTo(-r * .80, r * .72, -r * .86, r * .05); g.lineTo(-r * .86, -r * .72); g.quadraticCurveTo(-r * .5, -r * .72, 0, -r); g.closePath(); }; g.lineJoin = 'round'; const c = v < 0 ? '#ff5a45' : v < .34 ? '#ff7a5c' : v < .67 ? '#e6b54a' : '#9fd0ee';
    p(); g.fillStyle = 'rgba(6,9,12,.88)'; g.fill(); if (v > 0) { g.save(); p(); g.clip(); g.fillStyle = c; const h = r * 2.06 * clamp(v, .12, 1); g.fillRect(-r, r * 1.06 - h, r * 2, h); g.restore(); }
    p(); g.strokeStyle = up ? '#ffffff' : c; g.lineWidth = r * (up ? .30 : .22); g.stroke(); if (v < 0) { g.beginPath(); g.moveTo(-r * .12, -r * .95); g.lineTo(r * .22, -r * .30); g.lineTo(-r * .20, r * .10); g.lineTo(r * .10, r * .98); g.strokeStyle = c; g.lineWidth = r * .24; g.stroke(); } g.restore(); },
  mine() { const S = G.P && G.P.shield; return S ? clamp(Math.ceil(S.hp), 1, 100) : 0; },
  mark(key, x, y, k, v, up) { const n = v < 0 ? -1 : Math.max(1, Math.ceil(v / 100 * 12)), b = v < 0 && Math.sin(UI.t * 11) < 0 ? 1 : 0; if (b) UI.g.globalAlpha = .45; HU.put(key, x - 11 * k, y - 11 * k, 22 * k, 23 * k, n + '|' + (up ? 1 : 0), g => this.pic(g, 11 * k, 11 * k, 7.6 * k, n < 0 ? -1 : n / 12, up)); UI.g.globalAlpha = 1; },
  // which row belongs to whom is worked out the way HU.me does it
  draw() { const q = HU.g, k = q && q.k, P = G.P; if (!q || !P) return; const h = 40 * k, y = HU.myY, mw = (q.t ? 214 : 232) * k, mh = 29 * k, x = q.cR - mw - 10 * k; if (q.t && G.mode === 'play' && this.mine()) { const b = In.tbtn.find(b => b.a === 'shield'), v = this.mine() / 100; if (b) UI.arc(b.x, b.y, b.r * 1.10, v, v < .34 ? '#ff7a5c' : v < .67 ? '#e6b54a' : '#9fd0ee', 4 * k); }
    let Y = q.t ? y + h + 14 * k : y - 8 * k; Net.others().slice(0, 3).forEach((o, i) => { if (!q.t) Y -= mh; const t = this.at[o.id], br = t !== undefined && G.t - t < 4 && G.t >= t; if ((o.sd > 0 || br) && !o.dead) this.mark('sh' + i, x, Y + 14 * k, k, o.sd > 0 ? o.sd : -1, o.sh); if (q.t) Y += mh; }); },
  broke(q) { if (!q || this.at[q.id] !== undefined && G.t - this.at[q.id] < 1 && G.t >= this.at[q.id]) return; this.at[q.id] = G.t; q.sd = 0; UI.toast(HU.nameOf(q) + '\u2019s sled broke'); if (hypot(q.x - G.P.x, q.z - G.P.z) < 30) Snd.play('shbreak', q.x, q.z); },
  tick() { const P = G.P; if (!P) return; if (this.had && !P.shield && !P.dead && !P.down) { Net.ev('shbrk', 0); if (!G.msg) G.msg = { a: 'Your sled broke', b: 'Get a new one at the sled bench in the Mud Room', t: 5 }; } this.had = P.dead || P.down ? 0 : P.shield ? 1 : 0; },
};
{ const m0 = HU.me, t0 = G.tick, s0 = G.start, pu = Net.push, rc = Net.recv, hd = Net.handle;
  HU.me = function (dt) { m0.call(this, dt); SHM.draw(); };
  Object.assign(G, { start() { SHM.at = {}; SHM.had = 0; s0.call(this); }, tick(dt) { t0.call(this, dt); SHM.tick(); } });
  Object.assign(Net, {
    push(f) { const r = this.room; if (!r) return pu.call(this, f); this.room = { presence: s => { s.shd = this.on && this.playing ? SHM.mine() : 0; return r.presence(s); } }; try { return pu.call(this, f); } finally { this.room = r; } },
    recv(id, s, ...a) { rc.call(this, id, s, ...a); const q = this.ps.get(id); if (q && s) q.sd = Number.isFinite(+s.shd) ? clamp(+s.shd, 0, 100) : 0; },
    handle(q, k, d) { if (k === 'shbrk') { if (this.playing && G.P) SHM.broke(q); return; } hd.call(this, q, k, d); },
  });
}
