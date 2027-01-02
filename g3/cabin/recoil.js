// Recoil, the same on every map. Each shot throws the sights up and a little to one side, and they settle again by themselves. Every gun has its own: how hard, which way it likes to pull, how fast it comes back.
// The bullet always goes where the middle of the picture is, so the kick is real, and you can hold it down: pulling down takes the kick away first, and the sights don't sink below where you had them.
const RCL = {
  // what a gun's own number (rec in data.js) comes to, in degrees you can see. Automatic guns kick less a shot and climb; a single big shot jumps
  OWN: { gold50: .4, fruit: .4, rivet: .9, longshore: 1.05, needle: 1.1, landslide: 1.15, kettle: 1.1, hummer: 1.3, foghorn: 1.1, water: .9, hush: .85, kingfisher: .78, rattler: 1.22, drumline: 1.15, wasp: 1.1, bone: 1.1, rush: 1.3, hail: 1.15, chestnut: .9 },
  deg(g, id) { const r = Math.max(0, +g.rec || 0), auto = g.auto || (g.rpm || 0) > 520; return Math.min(6.6, (auto ? .68 * Math.pow(r, .9) : 1.06 * Math.pow(r, .87)) * (this.OWN[id] || 1)); },
  look: {}, // by gun: [which way it leans, how it wanders, where it starts]
  way(id) { let q = this.look[id]; if (q) return q; let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return this.look[id] = [((h % 97) / 96 - .5) * .7, 1.1 + (h >> 7) % 50 / 50 * 1.3, (h >> 13) % 63 / 10]; },
  // how much of it you get: a thumb on glass and a stick can't pull down as fast as a mouse
  hand() { return In.mode === 'touch' ? .68 : In.mode === 'pad' ? .82 : 1; },
  // the setting called Camera shake: Full, Half, Off. Off still leaves enough of the kick to feel which gun it is
  get shake() { const s = Cfg.shake; return s === undefined || s === null ? 1 : clamp(+s, 0, 10) / 10; },
  p: [0, 0], n: 0, hv: 0, last: -9, id: '',
  shot(G, w, g, k) { const id = w.id, P = G.P, t = G.t; this.n = this.id === id && t - this.last < .28 ? this.n + 1 : 0; this.id = id; this.last = t; const V = this.deg(g, id) * k * this.hand() * (.45 + .55 * this.shake) * (this.n > 7 ? .86 : 1) * (G.recoilK ? G.recoilK(w) : 1), q = this.way(id), R = Math.PI / 180;
    const side = g.cls === 'dual' ? (this.n % 2 ? 1 : -1) * .55 : q[0] + Math.sin(this.n * q[1] + q[2]) * .55 + rnd(-.16, .16); this.p[1] += V * R / .6; this.p[0] += V * .60 * side * R / .5; this.hv = V > 2.2 ? 1 : 0; G.kick[1] = Math.min(G.kick[1], .36); void P; },
  // once a picture, after you have moved the view. dp: how far you moved it up (+) or down (-)
  rest(G, dt, dp) { const K = G.kick, m = 1 - Math.exp(-36 * dt); for (let i = 0; i < 2; i++) { const d = this.p[i] * m; this.p[i] -= d; K[i] += d; const r = K[i + 2]; K[i + 2] = damp(r, 0, 10, dt); K[i] = damp(K[i], 0, G.t - this.last < .16 ? 4.2 : this.hv ? 5.4 : 8, dt); }
    if (dp < 0 && K[1] > 0) { const a = Math.min(K[1] * .6, -dp); K[1] -= a / .6; G.P.pitch += a; } },
  fresh() { this.p = [0, 0]; this.n = 0; this.last = -9; },
};
