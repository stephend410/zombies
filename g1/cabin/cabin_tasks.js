// The pause board: the round, everybody's numbers, and the list of things to do with where each missing piece lies right now.
// A line for the list: wrap HU.quests and push [done, 'Title', 'short words', { n: 'what to do next', p: [['a piece', 'where it is', 1 when you have it]], o: 45 }]. The last part may be left out: then the short words are shown.
// o: its place in the list, small first (power 10, train 20, sled 30, shovel 40, gingerbread 50, launcher 60, reindeer 70, calling him 75, everything else 80, Santa's story 90). Tasks.place(x, z, y) gives the name of a place.
const Tasks = {
  L: null, at: -9, top: 0, y: 0, max: 0, view: 0, box: null, was: 0,
  bare: a => String(AREAS[a] || '').replace(/^The /, ''),
  mid: i => { const d = DOORS[i]; return [(d.r[0] + d.r[2]) / 2, (d.r[1] + d.r[3]) / 2]; },
  // the name of a place, and outside also what it is near
  place(x, z, y, no) {
    if (!Number.isFinite(x) || !Number.isFinite(z) || x > 900) return ''; const a = World.areaAt(x, z, y ?? World.H(x, z, 0)); if (a < 0) return ''; const nm = this.bare(a); if (![AR.yard, AR.woods, AR.drive, AR.side, AR.deck].includes(a)) return nm;
    const L = []; if (a === AR.woods) { if (typeof SA !== 'undefined' && !no) L.push(['by the fallen sleigh', SA.X, SA.Z, 9]); if (typeof BigSnow !== 'undefined') L.push(['by the big snowman', BigSnow.X, BigSnow.Z, 5]); L.push(['by the pond', POND[0], POND[1], 10], ['by the cellar hatch', ...this.mid(DN.hatch), 9], ['by the side gate', ...this.mid(DN.side), 9], ['below the back deck', 0, -10, 9]); } else if (a === AR.yard) L.push(['by the gate', ...this.mid(DN.gate), 8], ['by the porch', 0, 33, 8]); else if (a === AR.drive) L.push(['by the gate', ...this.mid(DN.gate), 8], ['by the garage', ...this.mid(DN.gdoor), 8]); else if (a === AR.side) L.push(['by the gate to the woods', ...this.mid(DN.side), 7], ['by the mud room door', ...this.mid(DN.back), 7]);
    let b = '', m = 9; for (const [t, X, Z, r] of L) { const d = hypot(X - x, Z - z) / r; if (d < 1 && d < m) { m = d; b = t; } } if (!b && a === AR.woods) b = x < POND[0] - 9 ? 'left of the pond' : x > POND[0] + 9 ? 'right of the pond' : z < POND[1] ? 'behind the pond' : 'this side of the pond'; if (!b && a === AR.yard) b = x < -5 ? 'left side' : x > 9 ? 'right side' : 'by the far fence'; return nm + (b ? ', ' + b : '');
  },
  // ---- what each task says. The lines themselves come from HU.quests; these add the next step and the places
  MORE: [
    [/^Turn on the power/, () => ({ o: 10, n: 'Pull the big switch in the Cellar. Follow the candy-striped arrows' })],
    [/toy train|wrapping paper/, () => { const k = TRN.nxt(), w = TRN.why(); return { o: 20, n: !G.pow ? 'It needs the power first' : TRN.on() ? 'It is on its way. Guard it' : w ? w : 'Start it, then guard it to the Gift Room. Three trips open Weapon Upgrade', p: ALTN.map((t, i) => ['Trip ' + (i + 1), 'from the ' + t.replace(/^The /, ''), (G.al[i] | 0) >= ALN]).filter((q, i) => q[2] || i === k || !G.pow || i > k) }; }],
    [/^Weapon Upgrade/, q => q[0] ? { o: 21 } : { o: 21, skip: 1 }],
    [/sled|shield/i, () => { const L = Object.keys(PARTS).filter(k => PARTS[k].set === 'shield'), n = L.filter(k => G.have[k]).length, b = SPOTS.find(s => s.k === 'shbench'), at = b ? TK0.place(b.x, b.z) : 'Mud Room'; return { o: 30, t: 'Build the sled', n: n >= L.length ? 'You have all 3 pieces. Build it at the sled bench: ' + at : 'It guards your back. Find 3 pieces, build it in the ' + at, p: L.map(k => { const [x, z, y] = G.partAt(k); return [PARTS[k].name, TK0.place(x, z, y), G.have[k], k]; }) }; }],
    [/shovel/i, () => ({ o: 40, n: 'Walk up to one. Then walk over whatever sticks out of the snow', w: DG.spare().map(q => TK0.place(q[0], q[1])) })],
    [/gingerbread/i, q => { const S = GB.S, c = GB.spot(); return { o: 50, n: ['Find the cookie cutter, then bake him', 'Bake him in the Kitchen oven', 'He is in the oven. Wait for the knock', 'Catch him ' + GBK.need + ' times. ' + S.n + ' so far', 'Pick him up', ''][S.s] || q[2], p: S.s === 0 ? [['Cookie cutter', TK0.bare(c[4]), 0]] : [] }; }],
    [/^Find the reindeer|little reindeer/i, () => { const P = RD.spots(), w = P.filter((s, i) => !RD.has(i)).map(s => TK0.place(s[0], s[2], s[1])); return { o: 70, t: 'Find the 7 little reindeer', n: RD.n + ' of ' + RDN + ' found. Small, carved, with a bell. Walk up to them', w }; }],
    [/^Call the reindeer/i, q => ({ o: 75, n: q[2] })],
    [/sleigh pieces/i, () => ({ o: 90, n: 'Walk over each one, then go back to the sleigh', p: SA.spots().map((s, i) => [SA.NM[i], TK0.place(s[0], s[2], s[1]), SA.pm >> i & 1]) })],
    [/fell in the woods/i, () => ({ o: 90, n: 'Something came down behind the house', p: [['It lies', TK0.place(SA.X, SA.Z, undefined, 1), 0]] })],
    [/free him/i, () => { const c = SA.spot(); return { o: 90, n: (() => { const w = (G.P.guns || []).find(w => w.up > 0); return w ? 'Shoot the ice locks with your ' + G.nameOf(w) : 'Shoot the ice locks. You need an upgraded gun first'; })() + '. ' + SA.locks() + ' of 3 left', p: [['He is', TK0.place(c.x, c.z), 0]] }; }],
    [/Santa|sleigh|Krampus|black bell|your present/i, () => ({ o: 91 })],
  ],
  launcher() {
    const S = DG.S, B = G.built || {}, L = Object.keys(PARTS).filter(k => PARTS[k].set === 'macaw' && !PARTS[k].drop), n = L.filter(k => G.have[k]).length; if (!B.macaw) { const early = !n && G.round < DG.PIECE; return { t: 'Snowball Launcher', n: n >= L.length ? 'Hand the pieces to the big snowman in the Woods' : early ? 'From round ' + DG.PIECE + ' the dead drop its pieces, and some are buried' : 'The dead drop them, and some are buried in the snow', p: L.map(k => { const l = S.L.find(l => l[0] === k); return [PARTS[k].name, l ? (this.place(l[1], l[2], l[3]) || 'Woods') + ', on the ground' : early ? 'round ' + DG.PIECE : 'on the dead, or buried', G.have[k], k]; }) }; }
    if (S.q > 6) return {}; if (S.own === null) return { n: 'Take it from the big snowman in the Woods' }; if (S.own !== DG.me()) return { n: DG.nm(S.own) + ' has it' }; if (S.q === 0) { const h = DG.hatAt(); return { n: 'The snowman makes it stronger. Bring him his hat', p: [['Old top hat', this.place(h[0], h[2], h[1]), 0]] }; } return { n: DG.got() };
  },
  list() {
    const out = [], Q = HU.quests(), S = typeof DG !== 'undefined' && DG.S; let k = 0; for (const q of Q) { k++; let m = q[3] || null; if (!m) try { if (S && (/launcher/i.test(q[1]) || S.q < 7 && G.built.macaw && q[1] === DG.goal())) m = { o: 60, ...this.launcher() }; else { const f = this.MORE.find(r => r[0].test(q[1])); if (f) m = f[1](q); } } catch (e) { if (!this.er) { this.er = 1; console.warn('tasks', e); } m = null; } m = m || {}; if (m.skip) continue;
      out.push({ d: q[0] ? 1 : 0, t: m.t || q[1], n: m.n === undefined ? q[2] || '' : m.n, p: (m.p || []).filter(p => p && p[0]), w: m.w || [], o: (m.o ?? 80) + k * .01 }); }
    if (typeof RD !== 'undefined' && !RD.n && !out.some(q => /reindeer/i.test(q.t))) try { out.push({ d: 0, p: [], w: [], ...this.MORE.find(r => r[0].test('Find the reindeer'))[1](), o: 70 }); } catch (e) { } // the first one is worth looking for too
    return out.sort((a, b) => a.d - b.d || a.o - b.o);
  },
  // ---- laying it out
  fold(g, s, w, f) { g.font = '600 ' + f + 'px ' + FONT_T; const o = []; let l = ''; for (const q of String(s).split(' ')) { if (l && g.measureText(l + ' ' + q).width > w) { o.push(l); l = q; } else l = l ? l + ' ' + q : q; } if (l) o.push(l); return o; },
  // one task as lines: [kind, text, colour, second text]
  card(g, q, w, k) {
    const f = 16.5 * k, R = [], W0 = w - 34 * k; let h = 34 * k; if (q.n) for (const l of this.fold(g, q.n, W0, f)) { R.push(['n', l, h]); h += 20.5 * k; }
    if (q.w.length) { h += 2 * k; for (const l of this.fold(g, q.w.filter(Boolean).map((t, i, L) => t.replace(/ /g, '\u00a0') + (i < L.length - 1 ? '\u00a0\u00a0\u00b7\u00a0' : '')).join(' '), W0, f)) { R.push(['w', l, h]); h += 20.5 * k; } }
    if (q.p.length) h += 3 * k; for (const p of q.p) { g.font = '600 ' + f + 'px ' + FONT_T; const a = g.measureText(p[0]).width, x = 24 * k, one = p[2] || a + 12 * k + g.measureText(p[1] || '').width < W0 - x; R.push(['p', p, h, a, one]); h += 23 * k; if (!one) for (const l of this.fold(g, p[1], W0 - x, f)) { R.push(['q', l, h - 3 * k]); h += 19 * k; } }
    return { q, R, h: h + 10 * k };
  },
  lay(g, L, W, k) { const gap = 12 * k, N = clamp(Math.floor((W + gap) / (296 * k)), 1, 3), cw = (W - gap * (N - 1)) / N, H = Array(N).fill(0), out = []; for (const q of L.filter(q => !q.d)) { const c = this.card(g, q, cw, k); let i = 0; for (let j = 1; j < N; j++) if (H[j] < H[i] - 1) i = j; c.x = i * (cw + gap); c.y = H[i]; c.w = cw; H[i] += c.h + 10 * k; out.push(c); }
    let y = Math.max(...H, 0), x = 0; const D = L.filter(q => q.d), ch = []; g.font = '600 ' + 16 * k + 'px ' + FONT_T; if (D.length) { y += 2 * k; const lab = g.measureText('Done').width + 14 * k; x = lab; for (const q of D) { const w = g.measureText(q.t).width + 34 * k; if (x + w > W && x > lab) { x = lab; y += 26 * k; } ch.push([q.t, x, y, w]); x += w; } y += 26 * k; } return { C: out, ch, H: y, k }; },
  scroll(d) { const o = this.top; this.top = clamp(this.top + d, 0, this.max); return this.top !== o; },
  input(dt) { if (this.max <= 0) return; const v = Math.abs(In.ly) > .05 ? In.ly : 0; if (v) this.top = clamp(this.top + v * 900 * UI.u * dt, 0, this.max); const K = In.keys, k = (K.PageDown || K.ArrowRight || K.KeyD ? 1 : 0) - (K.PageUp || K.ArrowLeft || K.KeyA ? 1 : 0) || (In.raw[15] > .5 ? 1 : 0) - (In.raw[14] > .5 ? 1 : 0); if (k) this.top = clamp(this.top + k * 700 * UI.u * dt, 0, this.max); },
  inside(x, y) { const b = this.box; return UI.menu === 'pause' && b && x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]; },
};
const TK0 = Tasks;
{
  UI.score = function (R) {
    const T = Tasks, u = this.u, g = this.g, W = this.W, H = this.H, s = G.stats, now = this.t, k0 = Math.max(u, Math.min(.82, (W - 472 * u) / 640)), x = Math.max(this.sa.l + 476 * u, R - 1000 * u), w = R + 14 * u - x, y = this.sa.t + 26 * u, rm = Net.on && typeof Room !== 'undefined' && Room.code ? 38 * k0 : 0, hh = H - y - this.sa.b - 40 * u - rm, k = k0, dt = clamp(now - (T.was || now), 0, .05); if (now - T.was > .4 || !T.L) { T.top = T.y = 0; T.at = -9; } T.was = now; T.box = [x, y, w, hh]; T.input(dt); T.y = Math.abs(T.top - T.y) < .5 ? T.top : damp(T.y, T.top, 16, dt || .016);
    const tx = (s, X, Y, z, ...a) => this.tx(s, X, Y, z * k / u, ...a), pad = 18 * k; g.fillStyle = 'rgba(9,11,14,.90)'; HU.cut(g, x, y, w, hh + rm, 7 * u, 4); g.fill();
    // the round, the time, and everybody's numbers beside them
    const who = [[HU.myName(), [s.kills, s.heads, s.downs, s.deaths, s.revs, G.P.pts], HU.crew(G.P.crew).css], ...Net.others().map(q => [HU.nameOf(q), [q.k, ...(q.st || [0, 0, 0, 0]), q.pts], HU.crew(q.crew).css])], sec = (G.played ? G.played() : HU.clock) | 0, tm = (sec >= 3600 ? (sec / 3600 | 0) + ':' + String((sec / 60 | 0) % 60).padStart(2, '0') : String(sec / 60 | 0)) + ':' + String(sec % 60).padStart(2, '0');
    const n = Math.max(1, G.round | 0), hw = 122 * k, cH = Math.min(52 * k, 84 * k / HU.caneW(n)); tx('Round', x + pad + 40 * k, y + 22 * k, 14, 'rgba(243,233,210,.8)', 'center'); HU.cane(g, n, x + pad + 40 * k - HU.caneW(n) * cH / 2, y + 36 * k + (52 * k - cH) / 2, cH); 
    const rowH = 29 * k, tx0 = x + pad + hw, tw = w - pad * 2 - hw, nw = Math.min(150 * k, tw * .24), cw = (tw - nw) / 6, X = i => tx0 + nw + cw * (i + .5), C = ['Kills', 'Heads', 'Downs', 'Deaths', 'Revives', 'Points']; C.forEach((n, i) => tx(n, X(i), y + 22 * k, 14.5, '#e6b54a', 'center', 0, cw - 5 * k)); tx(tm, tx0 + 2 * k, y + 22 * k, 17, '#e6b54a', 'left', 0, nw - 8 * k);
    who.forEach(([n, v, c], j) => { const Y = y + 48 * k + j * rowH; g.fillStyle = 'rgba(243,233,210,.07)'; g.fillRect(tx0 - 8 * k, Y - 13 * k, tw + 8 * k, 26 * k); g.fillStyle = c; g.fillRect(tx0 - 8 * k, Y - 13 * k, 4 * k, 26 * k); tx(n, tx0 + 4 * k, Y, 17.5, c, 'left', 1, nw - 12 * k); v.forEach((v, i) => tx((v | 0).toLocaleString('en-US'), X(i), Y, i === 5 ? 16.5 : 18.5, INK, 'center', 1, cw - 8 * k)); });
    // the list. It shrinks a little to fit; when that is not enough it can be moved, and says so
    // the room number, all the way down where it covers nothing
    if (rm) { const Y = y + hh + rm / 2 - 3 * k; g.fillStyle = 'rgba(217,164,65,.14)'; g.fillRect(x + 8 * k, Y - 14 * k, w - 16 * k, 28 * k); tx('Room number', x + pad, Y, 17.5, '#e6b54a', 'left', 1); tx(Room.code.split('').join(' '), x + w - pad, Y, 23, INK, 'right', 1); }
    const y1 = y + Math.max(100 * k, 48 * k + who.length * rowH + 2 * k), vh = y + hh - y1 - 12 * k, LW = w - pad * 2 - 8 * k; if (now - T.at > .5 || T.W !== LW || T.vh !== vh) { T.at = now; T.W = LW; T.vh = vh; T.L = T.list(); let r = null; for (const f of [1.08, 1, .93]) { r = T.lay(g, T.L, LW, k * f); if (r.H <= vh - 34 * k) break; } T.r = r; }
    const r = T.r, open = T.L.filter(q => !q.d).length, more = r.H > vh - 34 * k, y2 = y1 + 34 * k, foot = more ? 34 * k : 0, view = y + hh - 10 * k - foot - y2; T.max = more ? Math.max(0, r.H - view) : 0; T.view = view; T.top = clamp(T.top, 0, T.max); T.y = clamp(T.y, 0, T.max);
    tx(open ? 'To do' : 'All done', x + pad, y1 + 14 * k, 21, '#e6b54a', 'left', 1); { const c = G.crates && G.crates[0], b = c && !c.bye && !(typeof Creep !== 'undefined' && Creep.gift) ? 'Mystery Presents: ' + T.place(c.s.x, c.s.z) : ''; if (b) tx(b, x + w - pad, y1 + 15 * k, 15.5, 'rgba(243,233,210,.82)', 'right', 0, w - pad * 2 - 110 * k); }
    g.save(); g.beginPath(); g.rect(x, y2 - 2 * k, w, view + 4 * k); g.clip(); const K = r.k, ox = x + pad, tk = (s, X, Y, z, c, ...a) => this.tx(s, X, Y, z * K / u, c, ...a);
    for (const c of r.C) { const Y = y2 + c.y - T.y, X0 = ox + c.x; if (Y > y2 + view || Y + c.h < y2) continue; g.fillStyle = 'rgba(243,233,210,.055)'; g.fillRect(X0, Y, c.w, c.h); g.fillStyle = '#b23a2a'; g.fillRect(X0, Y, 3 * K, c.h); tk(c.q.t, X0 + 14 * K, Y + 17 * K, 18, INK, 'left', 1, c.w - 24 * K);
      for (const l of c.R) { const Z = Y + l[2] + 9 * K, a = X0 + 14 * K; if (l[0] === 'n') tk(l[1], a, Z, 16.5, 'rgba(243,233,210,.86)'); else if (l[0] === 'w') tk(l[1], a, Z, 16.5, '#ffcf8a'); else if (l[0] === 'q') tk(l[1], a + 24 * K, Z, 16.5, '#ffcf8a'); else { const p = l[1], d = p[2]; if (d) tk('\u2713', a + 8 * K, Z, 16, '#7fc77a', 'center', 1); else if (p[3] && typeof partIcon === 'function') partIcon(g, p[3], a + 8 * K, Z, 7.5 * K, '#ffcf8a'); else { g.strokeStyle = 'rgba(243,233,210,.6)'; g.lineWidth = 1.6 * K; g.strokeRect(a + 2.5 * K, Z - 5.5 * K, 11 * K, 11 * K); } tk(p[0], a + 24 * K, Z, 16.5, d ? 'rgba(243,233,210,.5)' : INK); if (l[4] && !d) tk(p[1], a + 24 * K + l[3] + 12 * K, Z, 16.5, '#ffcf8a'); } } }
    if (r.ch.length) { const Y = y2 + r.ch[0][2] - T.y + 13 * K; tk('Done', ox, Y, 16, '#7fc77a'); for (const [t, X, Y0] of r.ch) { const Z = y2 + Y0 - T.y + 13 * K; tk('\u2713', ox + X + 7 * K, Z, 14, '#7fc77a', 'center', 1); tk(t, ox + X + 17 * K, Z, 16, 'rgba(243,233,210,.6)'); } }
    g.restore(); T.arr = null;
    if (more) { // a bar at the side, a shade where it goes on, and which button moves it
      const bx = x + w - 11 * k, q = view * clamp(view / r.H, .1, 1), Y = y2 + (view - q) * (T.max ? T.y / T.max : 0); g.fillStyle = 'rgba(243,233,210,.12)'; g.fillRect(bx, y2, 4 * k, view); g.fillStyle = '#d9a441'; g.fillRect(bx, Y, 4 * k, q); const sh = (a, b) => { const e = g.createLinearGradient(0, a, 0, b); e.addColorStop(0, 'rgba(9,11,14,0)'); e.addColorStop(1, 'rgba(9,11,14,.95)'); g.fillStyle = e; g.fillRect(x + 4 * k, Math.min(a, b), w - 18 * k, Math.abs(b - a)); }; if (T.y < T.max - 2) sh(y2 + view - 26 * k, y2 + view + 1); if (T.y > 2) sh(y2 + 20 * k, y2 - 1);
      const m = In.mode, l = m === 'pad' ? 'Right stick: see the rest' : m === 'touch' ? 'Swipe to see the rest' : 'Mouse wheel or left and right keys: see the rest', yy = y + hh - 24 * k, tri = (X, d, on) => { g.globalAlpha = on ? 1 : .3; g.fillStyle = '#d9a441'; g.beginPath(); g.moveTo(X - 9 * k, yy - d * 5 * k); g.lineTo(X + 9 * k, yy - d * 5 * k); g.lineTo(X, yy + d * 7 * k); g.fill(); g.globalAlpha = 1; }; tx(l, x + w / 2, yy, 16, 'rgba(243,233,210,.9)', 'center', 0, w - 130 * k); tri(x + 32 * k, -1, T.y > 2); tri(x + w - 36 * k, 1, T.y < T.max - 2); T.arr = [[x, y + hh - 48 * k, 74 * k, 48 * k, -1], [x + w - 78 * k, y + hh - 48 * k, 78 * k, 48 * k, 1]];
    }
  };
  // finger, mouse and wheel over the board move the board, not the menu beside it
  const t0 = UI.tap, d0 = UI.drag; UI.tap = function (x, y) { if (Tasks.inside(x, y)) { for (const a of Tasks.arr || []) if (x > a[0] && x < a[0] + a[2] && y > a[1] && y < a[1] + a[3]) { if (Tasks.scroll(a[4] * Tasks.view * .8)) Snd.play('ui'); } this.sdrag = 0; return; } return t0.call(this, x, y); };
  UI.drag = function (x, y, dy) { if (!this.sdrag && Tasks.inside(x, y)) { Tasks.scroll(-dy); Tasks.y = Tasks.top; return; } return d0.call(this, x, y, dy); };
  if (typeof addEventListener === 'function') addEventListener('wheel', e => { if (UI.menu === 'pause' && G.mode === 'pause') Tasks.scroll(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240)); }, { passive: true });
}
// ================================ big words in a fight ================================
// With zombies on you a message is smaller, higher up, seen through a little, and gone sooner, so it never stands between you and what you shoot at. Round numbers stay as they are
const Calm = { k: 0, t: 0, NEAR: 9, SIZE: .60, UP: .075, A: .82, FAST: .7 }; // k: 0 quiet .. 1 fight; NEAR: metres; UP: part of the screen's height; FAST: seconds more that pass for a message each second
{
  const m0 = HU.msg, y0 = HU.say; let on = 0, last = 0; HU.msg = function () { const P = G.P, now = UI.t, dt = clamp(now - last, 0, .1); last = now; let f = 0; if (P && !P.dead && G.mode === 'play') for (const z of G.zs) if (z.st > 0 && Math.abs(z.x - P.x) < Calm.NEAR && Math.abs(z.z - P.z) < Calm.NEAR && Math.abs(z.y - P.y) < 3) { f = 1; break; } Calm.t = f ? 1.2 : Math.max(0, Calm.t - dt); Calm.k = damp(Calm.k, Calm.t > 0 ? 1 : 0, 7, dt); if (G.msg && Calm.k > .5 && G.mode === 'play' && !/^Round \d/.test(G.msg.a)) G.msg.t -= dt * Calm.FAST; on = 1; try { m0.call(this); } finally { on = 0; } };
  HU.say = function (a, b, y, z, c, al, ...r) { const k = Calm.k; if (!on || k < .02) return y0.call(this, a, b, y, z, c, al, ...r); const g = UI.g, s = 1 - (1 - Calm.SIZE) * k, Y = y - UI.H * Calm.UP * k; g.save(); g.translate(UI.W / 2, Y); g.scale(s, s); g.translate(-UI.W / 2, -y); try { y0.call(this, a, b, y, z, c, al * (1 - (1 - Calm.A) * k), ...r); } finally { g.restore(); } };
}
// ================================ how to play: the pages that this changed, said shorter ================================
{
  const h0 = HU.HELP; HU.HELP = function () {
    const L = h0.call(this), use = UI.key('use') || 'Use', T = {
      'Power': 'Follow the candy-striped arrows from the yard to the big switch in the Cellar. Perks need the power, all but Rise and Shine Tea.',
      'The toy train': 'With the power on, start the train and keep the dead off it all the way up to the Gift Room. Three trips, one a round: Library, Garage, Cellar. If it runs down, hold ' + use + ' to wind it up.',
      'Mystery Presents': '950 points for a random gun. They always lie under a Christmas tree: follow the gold light. If you leave a gun, a teammate can have it. Sometimes they move to another tree.',
      'What is left': 'Pause and look at the list: what to do next, and where every missing piece lies right now. Small things are yours when you walk up to them.',
    }; for (const [, P] of L) for (const q of P) if (T[q[0]]) q[1] = T[q[0]]; return L;
  };
}

// The little signs beside the parts. The shared ones were drawn for other things (a beak, a feather, a bird cage), so this house has its own: a sled's rails, its board, a rope, a leaf blower, a block of ice and a kettle.
{
  const old = partIcon, L = (g, ...P) => { g.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]); };
  const S = {
    sh1(g) { for (const y of [-.5, .55]) { L(g, -1, y, .45, y); g.quadraticCurveTo(1, y, .95, y - .55); } L(g, -.55, -.5, -.55, .55); L(g, .2, -.5, .2, .55); },
    sh2(g) { L(g, -1, -.55, .5, -.55); g.quadraticCurveTo(1.05, -.55, 1.05, 0); g.quadraticCurveTo(1.05, .55, .5, .55); L(g, .5, .55, -1, .55, -1, -.55); L(g, -1, 0, .95, 0); },
    sh3(g) { g.moveTo(.75, -.1); g.ellipse(0, -.1, .75, .75, 0, 0, 7); g.moveTo(.36, -.1); g.ellipse(0, -.1, .36, .36, 0, 0, 7); L(g, .5, .45, 1, 1); },
    wp1(g) { g.moveTo(.1, .15); g.ellipse(-.42, .15, .52, .6, 0, 0, 7); L(g, .04, -.12, 1.1, .1); L(g, .04, .45, 1.1, .4, 1.1, .1); g.moveTo(-.75, -.32); g.quadraticCurveTo(-.45, -1.05, .02, -.2); },
    wp2(g) { L(g, 0, -1, .85, -.5, .85, .5, 0, 1, -.85, .5, -.85, -.5, 0, -1); L(g, -.85, -.5, 0, 0, .85, -.5); L(g, 0, 0, 0, 1); },
    wp3(g) { g.moveTo(-.7, .8); g.quadraticCurveTo(-1, -.35, -.05, -.4); g.quadraticCurveTo(.85, -.35, .55, .8); g.closePath(); L(g, .66, .25, 1.12, -.25); g.moveTo(-.6, -.2); g.quadraticCurveTo(-.05, -1.45, .5, -.2); }
  };
  partIcon = function (g, k, x, y, r, c) { if (!S[k]) return old(g, k, x, y, r, c); g.save(); g.translate(x, y); g.scale(r * 1.12, r * 1.12); g.strokeStyle = c; g.lineWidth = .24; g.lineCap = g.lineJoin = 'round'; g.beginPath(); S[k](g); g.stroke(); g.restore(); };
}
// While the game counts back in after a pause, the big banner waits its turn instead of lying under the numbers.
{ const m0 = HU.msg; HU.msg = function () { if (typeof Pz !== 'undefined' && Pz.st === 2 && Pz.cold()) return; return m0.call(this); }; }
