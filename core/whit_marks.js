// Hit marks: four short strokes round the crosshair. White: your shot landed. Red: it killed. Red only comes from a zombie that is really dead: alone and as the host that is the same instant, as a guest the host says so and the zombie drops in that very moment.
// Each has a small sound of its own, worked out here. However many you hit at once, it is one mark and one sound.
const HITM = ['Off', 'No sound', 'On'], HM = {
  h: 9, k: 9, hd: 0, kd: 0, n: 0, kn: 0, q: 0, qn: 0, last: -9, lp: 0, run: 0, cnt: { hit: 0, head: 0, kill: 0, snd: 0 }, // h, k: seconds since the last hit and the last kill
  AUTO: { wbird: 1, flo: 1, lvf: 1, vine: 1, lvk: 1 }, // things that go on killing by themselves: no mark for those
  lv() { return Cfg.hitm === 0 || Cfg.hitm === 1 ? Cfg.hitm : 2; },
  item() { const n = this.lv(), f = d => { Cfg.hitm = (this.lv() + (d < 0 ? 2 : 1)) % 3; if (Cfg.hitm === 2) this.play(1, 1); }; return { t: 'Hit markers', v: HITM[n], on: n > 0, lr: f, f: () => f(1), sub: 'White when your shot hits, red when it kills' }; },
  clear() { this.h = this.k = 9; this.n = this.kn = this.q = this.qn = this.run = 0; this.last = -9; },
  hit(hd) { this.cnt.hit++; if (hd) this.cnt.head++; if (this.h > 0) { this.hd = 0; this.n = 0; } this.h = 0; this.n++; if (hd) this.hd = 1; this.q = Math.max(this.q, hd ? 2 : 1); },
  kill(hd) { this.cnt.kill++; if (this.k > 0) { this.kd = 0; this.kn = 0; } this.k = 0; this.kn++; if (hd) this.kd = 1; this.q = hd ? 4 : Math.max(this.q, 3); this.qn++; },
  // once a frame: whatever landed since the last one is one sound. A fast gun ticks ever more softly, a kill always gets through
  tick(dt) { if (this.q) { const now = performance.now() / 1000, gap = now - this.last, q = this.q, n = this.qn; if (q > 2 ? gap > .05 || gap < 0 || this.lp < 3 : gap > .06 || gap < 0) { this.run = gap < .18 && gap >= 0 ? Math.min(1, this.run + .2) : 0; this.last = now; this.lp = q; this.play(q, n); } this.q = this.qn = 0; } this.h += dt; this.k += dt; },
  play(q, n) { if (this.lv() < 2 || !Cfg.snd) return; this.cnt.snd++; if (!Snd.live || !Snd.n) return; const S = Snd, t = S.ac.currentTime + .004, r = .985 + Math.random() * .03;
    if (q < 3) { const o = S.at(null, null, (q > 1 ? .42 : .36) * (1 - this.run * .5), 0); S.noise(o, t, .012, q > 1 ? 5200 : 3300, .8, 'bandpass', q > 1 ? 4300 : 2500, 1.6); S.tone(o, t, q > 1 ? .060 : .048, (q > 1 ? 2350 : 1480) * r, .42, 'triangle', (q > 1 ? 1900 : 1050) * r, .001); if (q > 1) S.tone(o, t + .008, .055, 3530 * r, .16, 'sine', 3400, .001); return; }
    const o = S.at(null, null, .38, .03), f = (q > 3 ? 1.26 : 1) * r; S.noise(o, t, .016, 2400, .8, 'bandpass', 1300, 1.2); S.tone(o, t, .070, 760 * f, .55, 'triangle', 400 * f, .001); S.tone(o, t + .048, .120, 505 * f, .60, 'triangle', 245 * f, .001); S.tone(o, t, .080, 170, .50, 'sine', 70, .001); if (q > 3) S.tone(o, t + .048, .080, 2700 * r, .15, 'sine', 2550, .001); if (n > 2) S.tone(o, t + .100, .110, 380 * f, .42, 'triangle', 190 * f, .001); }, // a click, then a lower knock under it. Three or more at once: one more knock
  strokes(g, cx, cy, a, b, w, c, al) { g.globalAlpha = al; for (const [col, W] of [['rgba(8,8,10,.72)', w + 2.2], [c, w]]) { g.strokeStyle = col; g.lineWidth = W; g.beginPath(); const x = W > w ? .8 : 0; for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.moveTo(cx + i * (a - x), cy + j * (a - x)); g.lineTo(cx + i * (b + x), cy + j * (b + x)); } g.stroke(); } },
  draw(U, cx, cy) { if (!this.lv()) return; const P = G.P; if (P.hit > .999 && this.h > .1) { this.h = 0; this.hd = 0; } // a bird, a lock: things that say so themselves
    const kl = this.k < .40, wt = this.h < .20 && !(kl && this.k - this.h < .02); if (!kl && !wt) return; const g = U.g, u = Math.max(U.u, .72), cap = g.lineCap; g.lineCap = 'butt';
    if (kl) { const t = this.k, p = 1 - Math.pow(1 - clamp(t / .07, 0, 1), 2), a = (9.5 - 2.5 * p) * u, L = (9 + (this.kd ? 3 : 0) + 3 * (1 - p)) * u; this.strokes(g, cx, cy, a, a + L, 3.4 * u, '#ff2b1f', 1 - smooth(.22, .40, t)); }
    if (wt) { const t = this.h, p = 1 - clamp(t / .05, 0, 1), a = (kl ? 2.6 : 5.6 + 1.8 * p) * u, L = (kl ? 3.4 : 6.6 + (this.hd ? 3.2 : 0)) * u; this.strokes(g, cx, cy, a, a + L, (this.hd ? 2.9 : 2.3) * u, '#ffffff', 1 - smooth(.09, .20, t)); }
    g.lineCap = cap; g.globalAlpha = 1; },
};
{ const h0 = G.hurtZ, k0 = G.onKill, s0 = G.start, t0 = G.tick, u0 = UI.def; let deep = 0; Object.assign(G, {
  start() { HM.clear(); s0.call(this); },
  tick(dt) { t0.call(this, dt); HM.tick(dt); },
  hurtZ(z, d, o = {}) { const P = this.P; if (deep || !P) return h0.call(this, z, d, o); const was = P.hit, live = z && !z.dying; P.hit = 0; deep = 1; try { return h0.call(this, z, d, o); } finally { deep = 0; const on = P.hit > .999; P.hit = on ? .999 : was; if (live && (on || o.k === 'gun' && z.fl === 1) && !HM.AUTO[o.k]) HM.hit(o.head ? 1 : 0); } },
  onKill(z, by, o) { const r = k0.call(this, z, by, o); if (by === Net.me && !(o && HM.AUTO[o.k])) HM.kill(o && o.head ? 1 : 0); return r; },
});
  UI.def = function () { const L = u0.call(this); if (this.menu !== 'settings' || !Array.isArray(L) || L.some(q => q && q.t === 'Hit markers')) return L; const i = L.findIndex(q => q && q.t === 'Field of view'); L.splice(i < 0 ? 1 : i + 1, 0, HM.item()); return L; };
}
