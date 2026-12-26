// The walking stick, from the controller to your legs, in one place. Load it right after glide.js. Shared by every map.
// Let go and you stop. A light touch is a slow walk. Click the stick to run, and you run until you stop pushing forward. The looking stick, keys and touch are not touched here.
const WALK = {
  dead: .31, full: .96, curve: 1.6, // a stick that rests, leans or has a thumb lying on it stays inside .31, at any angle. After that the speed climbs smoothly
  gone: 0, k: 1, cut: 0, away: 0, long: 0, low: [1, 1], ms: [new Array(10).fill(0), new Array(10).fill(0)], st: [{ x: 0, y: 0, t: 0 }, { x: 0, y: 0, t: 0 }], ask: -9e9, was: 0, pace: [[0, 0], [0, 0]],
  S: { id: '', w: [], at: -1e9, n: 0, x: 0, y: 0, run: 0 }, out: { x: 0, y: 0, nav: [0, 0] },
  // is anybody looking at this window? The map sits in a frame of the front page, so the page around it counts too
  front() { try { return document.hasFocus() || window.parent !== window && window.parent.document.hasFocus(); } catch (e) { return true; } },
  // the one rule for a lost signal: a stick that is out while NOTHING on the whole controller changes any more has not been heard. It counts as let go until something changes again
  heard(pad, x, y) {
    const S = this.S, now = performance.now(), id = pad.id + '|' + pad.index, A = pad.axes, B = pad.buttons, val = b => typeof b === 'number' ? b : b.value || (b.pressed ? 1 : 0); if (S.id !== id) { S.id = id; S.w = [...A, ...Array.from(B, val)]; S.at = -1e9; S.n = S.run = 0; this.gone = 1; return false; }
    let news = false, k = 0; for (let i = 0; i < A.length; i++, k++) if (S.w[k] !== A[i]) { S.w[k] = A[i]; news = true; } for (let i = 0; i < B.length; i++, k++) { const v = val(B[i]); if (S.w[k] !== v) { S.w[k] = v; news = true; } }
    const g = now - S.at, t = hypot(x, y), e = Math.max(Math.abs(x), Math.abs(y), t) > .97 ? 1 : 0, L = this.pace[e];
    if (news) { const same = hypot(x - S.x, y - S.y) < .06; if (S.run && g < 3000 && same) { this.ask = now; G.P.askT = G.t; } /* back exactly where it was: you never let go, so you run on */ if (S.o && S.e === e && g < 3000 && (!this.gone || same)) { L[0] = Math.min(L[0] + Math.min(g, 100), 1e5); L[1] = Math.max(L[1] * .9995, g); } S.run = this.gone = 0; this.k = 1; S.at = now; S.n = 0; S.x = x; S.y = y; S.o = t > this.dead; S.e = e; return true; }
    // how long is too long? Every thumb trembles, and this learns how much yours does (three times its own longest pause). Never longer than .35 s, or .6 s for a stick pushed hard against its edge, where it can stand truly still
    S.n++; const far = !this.front(), top = e ? 600 : 350, wait = far ? 150 : L[0] > 4000 ? clamp(L[1] * 3, 150, top) : top; if (t > this.dead && !this.gone) { if (g < 9000) this.long = Math.max(this.long, g); if (S.n > 3 && g > wait) { if (this.k === 1) S.run = G.P && G.P.sprint ? 1 : 0; this.k = clamp(1 - (g - wait) / 200, 0, 1); /* it fades out over a fifth of a second, so a thumb that only paused is a dip and not a stop */ if (!this.k) { this.gone = 1; this.cut++; if (far) this.away++; } } } return !this.gone;
  },
  read(pad, x, y) {
    const o = this.out, now = performance.now(); o.x = o.y = 0; o.nav = [0, 0]; if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1.05 || Math.abs(y) > 1.05) return o; this.note(pad, now); const t = hypot(x, y), ok = this.heard(pad, x, y);
    const b = pad.buttons[Cfg.bind.sprint], c = b && (b === 1 || b.pressed || b.value > .28) ? 1 : 0; if (c && !this.was) this.ask = now; this.was = c; if (G.P && G.P.sprint) G.P.runT = G.t; /* a crouch right after a run is a slide, also when a shot just ended the run */ if (!ok || t <= this.dead) return o;
    const l = Math.min(1, (t - this.dead) / (this.full - this.dead)); let s = Math.pow(l, this.curve); if (l > .4 && y < 0 && G.P && (G.P.sprint || now - this.ask < 350)) s = 1; // a run is a run: easing the thumb a little doesn't drop you out of it
    s *= this.k; o.x = x / t * s; o.y = y / t * s; o.nav = [x / t * l, y / t * l]; return o; // nav is for the menus: they keep a straight line
  },
  // where both sticks lie when nothing moves them, kept on this device only under 'zwalk': how long they stood still at 0 to 5 %, 5 to 10 % ... of the way out, and the lowest of those
  note(pad, now) { for (let i = 0; i < 2; i++) { const q = this.st[i], x = +pad.axes[i * 2] || 0, y = +pad.axes[i * 2 + 1] || 0; if (hypot(x - q.x, y - q.y) > .012) { q.x = x; q.y = y; q.t = q.n = now; continue; } if (now - q.t > 400) { const l = hypot(x, y), k = Math.min(9, l * 20 | 0); this.ms[i][k] += Math.min(100, now - (q.n || now)); if (l < this.low[i]) this.low[i] = l; } q.n = now; } },
  save() { try { localStorage.setItem('zwalk', JSON.stringify({ cut: this.cut, away: this.away, long: Math.round(this.long), pace: this.pace.map(a => a.map(Math.round)), low: this.low.map(v => +v.toFixed(3)), ms: this.ms.map(a => a.map(Math.round)), at: this.st.map(q => [+q.x.toFixed(3), +q.y.toFixed(3)]) })); } catch (e) { } },
};
try { const o = JSON.parse(localStorage.getItem('zwalk') || 'null'); if (o && Array.isArray(o.ms) && o.ms.length === 2 && Array.isArray(o.low)) Object.assign(WALK, { cut: +o.cut || 0, away: +o.away || 0, long: +o.long || 0, low: o.low.map(Number), pace: Array.isArray(o.pace) && o.pace.length === 2 ? o.pace.map(a => a.map(Number)) : WALK.pace, ms: o.ms.map(a => a.map(Number)) }); } catch (e) { }
{ const s0 = HANDS.save; HANDS.save = function () { s0.call(this); WALK.save(); }; }
// running without a click is for keys and touch. On a controller it is a click, always, whatever was saved
G.selfRun = () => In.mode !== 'pad';
// and a slide comes out of a run, not out of a walk
{ const f0 = G.fast; G.fast = function (fwd) { const P = this.P; if (In.mode !== 'pad') return f0.call(this, fwd); return P.sl <= 0 && hypot(P.vx, P.vz) > 3.6 && (P.sprint || this.t - (P.runT ?? -9) < .4 && fwd > .25); }; }
// a body that leans on you. (a, b) is how far everybody around you wants to move you, (wx, wz) where your stick points. Standing still you stay where you are; only a teammate standing in the very same spot still parts from you
G.shove = function (a, b, wx, wz, dt) { const l = hypot(wx, wz); if (l < .04) { const P = this.P; if (!Net.others().some(q => !q.dead && !q.down && hypot(q.x - P.x, q.z - P.z) < .5)) return [0, 0]; const n = hypot(a, b), m = .8 * dt; return n > m ? [a / n * m, b / n * m] : [a, b]; }
  const x = wx / l, z = wz / l, on = clamp(a * x + b * z, -1.7 * dt, 0), side = clamp(b * x - a * z, -.4 * dt, .4 * dt); return [x * on - z * side, z * on + x * side]; };
{ const d0 = UI.def; UI.def = function () { const L = d0.call(this); if (!Array.isArray(L) || this.menu !== 'controls') return L; const d = L.find(q => q && q.t === 'Stick dead zone'); if (d) d.t = 'Dead zone of the looking stick'; const j = L.find(q => q && q.t === 'Drift check'); if (j) j.sub += '  \u00b7  Walk let go ' + WALK.cut + '  \u00b7  Lowest rest ' + WALK.low.map(v => v > .99 ? '-' : Math.round(v * 100)).join(' / '); return L.filter(q => !(q && q.t === 'Run when pushing forward')); }; }
