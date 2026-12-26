// A computer that can't keep up. One file for every map: load it after ipad.js and before main.js.
// 1 a computer whose picture chip is known to be weak, or that crawled here before, starts with the lighter picture an iPad gets (ipad.js). Quality "Sharp" switches that off
// 2 a computer that crawls while you play (under about 15 pictures a second) gets everything that is not needed taken away within two seconds, not one thing at a time
// A computer that holds its pictures never notices any of this
const WEAK = {
  KEY: 'favela-light', DAYS: 21, n: 0, bad: 0, told: 0, deep: 0,
  chip() { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return ''; const x = g.getExtension('WEBGL_debug_renderer_info'), s = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return s; } catch (e) { return ''; } },
  soft: s => /swiftshader|llvmpipe|softpipe|basic render|software/i.test(s) || /intel/i.test(s) && /\b(U?HD) Graphics\b/i.test(s) && !/arc|iris/i.test(s),
  was() { try { const t = +localStorage.getItem(this.KEY); return t > 0 && Date.now() - t < this.DAYS * 864e5; } catch (e) { return false; } },
  mark() { try { localStorage.setItem(this.KEY, Date.now()); } catch (e) { } },
  begin() { if (PAD.on || /[?&]ipad=0/.test(location.search || '') || typeof Cfg === 'object' && Cfg.quality === 'Sharp') return; if (this.was() || this.soft(this.chip())) { PAD.on = true; this.on = 1; this.plain(); } },
  // plainer than an iPad's: no fine copies inside rooms, rougher ones from nine metres on, and it may get smaller
  plain() { PAD.SET = { ...PAD.SET, Auto: [.85e6, .20e6, .72, .50, .010], Smooth: [.60e6, .16e6, .70, .42, .012] }; PAD.part = function (k) { if (!k.cut) return k; const f = k.far && k.sd > 9 ? k.far : k, s = k.sd * .022 + .03, T = this.STEP; let n = f.n; for (let i = 0; i < T.length && T[i] <= s; i++) n = f.cut[i]; f.sh.n = n; return f.sh; }; },
  // everything at once: the smallest picture, no mirror, no soft corners, a shorter view
  strip(M) { const R = View.R, Q = R.q, px = M.cv.width * M.cv.height || 1, L = [['mirror', false], ['lampsh', false], ['ao', false], ['air', false], ['shq', 4], ['far', .5]]; M.lost ||= []; for (const [k, v] of L) if (k === 'air' ? Q.air !== false : typeof v === 'number' ? k === 'far' ? Q.far > v : Q[k] < v : Q[k]) { M.lost.push([k, Q[k]]); Q[k] = v; } if (!this.deep) { this.deep = 1; this.min0 = M.min; } M.min = Math.min(M.min, clamp(Math.sqrt(.30e6 / px) / (M.max || 1), .3, 1)); M.d1 = R.dyn = Math.max(M.min, Math.min(M.d1, Math.sqrt(.42e6 / px) / (M.max || 1))); M.try = null; M.rise = M.fix = M.good = M.slow = 0; M.cool = 2; M.sharpT = 0; },
  tick(M, raw) {
    if (G.mode !== 'play' || G.over || document.hidden || !View.R || Cfg.quality === 'Sharp' || !(raw > 1)) { this.n = 0; return; }
    if (raw > 66 && raw < 1500) { this.n++; this.bad += Math.min(raw, 400); } else if (raw < 45) { this.n = Math.max(0, this.n - 2); this.bad = Math.max(0, this.bad - raw * .5); }
    if (this.n >= 8 && !(this.cool > performance.now())) { this.n = 0; this.cool = performance.now() + 9000; this.strip(M); }
    if (this.bad > 9000 && !this.told) { this.told = 1; this.mark(); if (typeof UI === 'object' && UI.toast) UI.toast(this.on ? 'Your computer is working hard, so the picture got simpler' : 'Your computer is working hard. The next game starts with a simpler picture'); }
    if (this.deep && raw < 24 && M.ft < 19 && !(M.lost && M.lost.length)) { this.ok = (this.ok || 0) + raw; if (this.ok > 15000) { this.deep = this.ok = 0; M.min = this.min0; } } else this.ok = 0;
  },
};
if (typeof PAD === 'object') WEAK.begin();
