// Lights out. Until somebody throws the switch in the Power House the whole hill is dark: three street lamps on their own wire, the fires, and glow paint that shows the way. Then the light runs out from the Power House over the roofs.
// Everything here is worked out from one number, how far the light has come, and that comes from the switch: every player sees the same, and whoever joins later finds the hill as it is.
const NI = {
  X: 25, Z: 25.5, T: 4.2, FAR: 104, k: 1, R: 999, w: 1, st: 0,
  KEEP: [[6.6, 40.4], [-10.6, 16.4], [37.5, 24]], keep: [], // the lamps that never went out: by the food cart, over the stairs up to the Walkways, at the bottom of the back stairs
  OFF: .012, // signs, strings and windows with no power: a trace
  // 0 dark, 1 lit, for a place. A lamp catches, stutters and holds as the light goes by
  lv(x, z, t = View.R ? View.R.time : 0) { if (this.R > 900) return 1; if (this.R < -50) return 0; const d = hypot(x - this.X, z - this.Z), s = clamp((this.R - d) / 7, 0, 1); if (s <= 0 || s >= 1) return s; return s * (hash2(Math.floor(t * 17), d * 3 | 0, 5) < .38 ? .18 : 1); },
  // how much of itself a lamp keeps with no power
  own(q) { const c = q.c; if (this.KEEP.some(p => hypot(p[0] - q.x, p[1] - q.z) < 1.6)) { if (!this.keep.some(p => p[0] === q.x && p[1] === q.z)) this.keep.push([q.x, q.z]); return 1; } if (q.r === 7 && Math.abs(c[2] / c[0] - .3) < .11 && Math.abs(c[1] / c[0] - .64) < .09) return .22; /* the little battery lamp over a door */ return c[0] > c[1] * 2 && c[1] > c[2] * 1.7 && c[1] > c[0] * .15 ? .75 : c[0] === 10 && c[1] === 6 && c[2] === 2.3 ? .30 : .012; },
  tick() { const u = DK.up; this.k = u < 0 ? 1 : u; this.R = u < 0 || u >= 1 ? 999 : u <= 0 ? -99 : 1 + this.FAR * Math.pow(u, .9); },
};
// ---- the lamps, and the map of soft light on the ground, both by how far away they are ----
{ const f0 = Lamps.frame, l0 = Lamps.lists, b0 = DK.bake, own = [], S = []; let n = 0;
  Lamps.frame = function (R, t) {
    if (NI.R > 900) return f0.call(this, R, t); const L = World.lamps; n = 0; for (const q of L) { if (q.nk === undefined) q.nk = DK.lampQ && DK.lampQ.some(e => e[0] === q && !e[2]) ? 9 : NI.own(q); const v = q.nk > 1 ? 1 - NI.lv(q.x, q.z, t) : Math.max(q.nk, NI.lv(q.x, q.z, t)); if (v >= 1) continue; const c = own[n] ||= [0, 0, 0]; for (let i = 0; i < 3; i++) c[i] = q.c[i] * v; S[n * 2] = q; S[n * 2 + 1] = q.c; q.c = c; n++; }
    try { return f0.call(this, R, t); } finally { for (let i = 0; i < n; i++) S[i * 2].c = S[i * 2 + 1]; n = 0; } };
  // which lamps matter where is decided by what they give when they burn, not by how dark it is just now
  Lamps.lists = function (gl, L) { const m = n; for (let i = 0; i < m; i++) { const q = S[i * 2], c = q.c; q.c = S[i * 2 + 1]; S[i * 2 + 1] = c; } try { return l0.call(this, gl, L); } finally { for (let i = 0; i < m; i++) { const q = S[i * 2], c = q.c; q.c = S[i * 2 + 1]; S[i * 2 + 1] = c; } } };
  DK.bake = function (L) {
    const r = b0.call(this, L), { w, h, d } = L, W = World, near = l => W.lamps.concat(...(this.sets || [])).some(q => { if (hypot(q.x - l[0], q.z - l[2]) > 3.2) return false; const k = q.nk ?? (this.lampQ.some(e => e[0] === q) ? 0 : NI.own(q)); return k > .5; }), out = [], bat = [];
    for (const l of W.lights) if (!this.inD(l[0], l[2]) && near(l)) out.push(l); for (const s of SPOTS) { const k = { gum: .30, crate: .55, wpbench: .22, wall: .40 }[s.k]; if (!k) continue; const c = Math.cos(FACE[s.f]), q = Math.sin(FACE[s.f]), col = s.k === 'gum' ? [.2, 1.1, .75] : s.k === 'crate' ? [.9, .6, .2] : s.k === 'wpbench' ? [.9, .35, .9] : [.4, .65, .75]; bat.push([s.x - q * 1.1, 1.5, s.z - c * 1.1, s.k === 'wall' ? 3 : 5.5, ...col.map(v => v * k)]); }
    const fo = this.sum(out, w, h), fr = this.sum([...this.red.map(q => [q[0] - q[3] * 1.2, q[2], q[1] - q[4] * 1.2, 7, .30, .016, .010]), ...bat], w, h), fl = this.sum(this.LAN.map(q => [q[0], q[2], q[1], 5, .50, .21, .06]), w, h), off = this.off, on = this.lit, D = this.ds = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i / 2 + OX + .25, z = j / 2 + OZ + .25, o = j * w + i, u = o * 4, I = off[u + 3] <= 3 && on[u + 3] !== off[u + 3]; D[o] = Math.min(255, hypot(x - NI.X, z - NI.Z) * 2); for (let c = 0; c < 3; c++) { const q = o * 3 + c; off[u + c] = clamp((I ? fo[q] * .3 + fr[q] + fl[q] : fo[q] + fr[q] * .7 + fl[q] * .5) / 3, 0, 1) * 255; } if (!I) off[u + 3] = Math.max(26, d[u + 3] * .34); }
    return r; };
  DK.curve = t => clamp(t / NI.T, 0, 1);
  DK.setPw = function (k) {
    World.lamps = this.sets[k <= 0 ? 0 : k >= 1 ? 1 : 2]; if (k === this.up) { NI.tick(); return; } this.up = k; NI.tick(); for (const [q, c0, on] of this.lampQ) for (let i = 0; i < 3; i++) q.c[i] = c0[i] * (on ? (k > 0 ? on : 0) : k >= 1 ? 0 : 1);
    if (k > 0 && k < 1 && Math.abs(k - (this.mk ?? -9)) < .042) return; this.mk = k; const a = this.off, b = this.lit, c = this.buf; if (k <= 0 || k >= 1) c.set(k >= 1 ? b : a); else { const T = this.lut ||= new Uint16Array(256), D = this.ds; for (let i = 0; i < 256; i++) T[i] = smooth(0, 1, (NI.R - i / 2) / 7) * 256; for (let o = 0, i = 0; o < D.length; o++, i += 4) { const m = T[D[o]]; if (m === 0) { c[i] = a[i]; c[i + 1] = a[i + 1]; c[i + 2] = a[i + 2]; c[i + 3] = a[i + 3]; } else for (let e = 0; e < 4; e++) c[i + e] = a[i + e] + ((b[i + e] - a[i + e]) * m >> 8); } } View.R.setLightMap(this.gw, this.gh, c, View.R.lmr); };
  // the torch on your gun comes on out in the street as well while it is dark there
  const d0 = DK.dim; DK.dim = function (x, z, y) { if (d0.call(this, x, z, y)) return true; const k = World.ci(x, z); if (k < 0 || !this.off || World.area[k] === 11 || this.goal >= 1 && NI.R > 900 || NI.lv(x, z, 0) > .5) return false; const o = (clamp((z - OZ) * 2 | 0, 0, this.gh - 1) * this.gw + clamp((x - OX) * 2 | 0, 0, this.gw - 1)) * 4, L = this.off; return L[o] + L[o + 1] + L[o + 2] < (this.on ? 62 : 44); };
}
// ---- the shader: moon and sky are held back, and everything that shines on its own waits for the light to reach it ----
{ const p0 = Renderer.prototype.prog, c0 = Renderer.prototype.common, a0 = Renderer.prototype.airPass, put = (f, a, b) => { if (!f.includes(a)) throw Error('night: ' + a.slice(0, 40)); return f.replace(a, b); }, u4 = new Float32Array(4), u6 = new Float32Array(12);
  Renderer.prototype.prog = function (v, f, ...z) {
    if (typeof f === 'string' && f.includes('vec3 light(vec3 p, vec3 n')) {
      f = put(f, 'float shade(vec3 p, vec3 n){', `uniform vec4 uPw; uniform vec4 uKp[3];
float pwl(vec3 p){ if(uPw.x>900.) return 1.; float d=length(p.xz-vec2(${NI.X.toFixed(1)},${NI.Z.toFixed(1)})); if(d>112.) return 1.; if(uPw.x<-50.) return 0.; float s=clamp((uPw.x-d)/7.,0.,1.); if(s>0.&&s<1.){ float h=fract(sin(floor(uPw.z*17.)*12.9+floor(d*.7+p.y*.4)*78.2)*43758.5); s*=h<.38?.18:1.; } return s; }
float shade(vec3 p, vec3 n){`);
      f = put(f, '\n#ifdef VIEW\n amb+=vec3(.165', '\n float nw=pwl(p),nd=mix(uPw.y,1.,max(nw,1.-dk)); amb*=nd; moon*=mix(uPw.w,1.,nw);\n#ifdef VIEW\n amb+=vec3(.165');
      f = put(f, '*(.25+.75*open)*(1.+fl*3.)+base*.5', '*(.25+.75*open)*nd*(1.+fl*3.)+base*.5');
      f = put(f, ' return r+em; }', `
#ifndef SKIN
#ifndef VIEW
 if(uPw.x<900.&&uM[3]==vec4(0.,0.,0.,1.)){ float k=nw; for(int i=0;i<3;i++) if(length(p.xz-uKp[i].xy)<.8) k=1.; em*=mix(${NI.OFF.toFixed(3)},1.,k); }
#endif
#endif
 return r+em; }`);
      if (f.includes('vec3 c=pow(s.rgb,vec3(1.6))*2.0+')) f = put(f, 'vec3 c=pow(s.rgb,vec3(1.6))*2.0+', 'vec3 c=pow(s.rgb,vec3(1.6))*2.0*(uPw.x>900.?1.:mix(.55,1.,clamp(uPw.x/104.,0.,1.)))+');
      if (f.includes('if(abs(vG*255.-159.)<.4){')) f = put(f, 'if(abs(vG*255.-159.)<.4){', 'if(abs(vG*255.-148.)<.6){ float k=pwl(vW); em*=mix(1.,.012,k); alb*=mix(1.,.22,k); }\n#ifndef SKIN\n#ifndef VIEW\n if(vG>.12&&uPw.x<900.&&uM[3]==vec4(0.,0.,0.,1.)) alb*=mix(.22,1.,pwl(vW));\n#endif\n#endif\n if(abs(vG*255.-159.)<.4){');
      if (f.includes('{ vec3 nx=dFdx(N),ny=dFdy(N);')) f = put(f, '{ vec3 nx=dFdx(N),ny=dFdy(N);', 'if(abs(vT.a-.004)<.0015) em*=mix(.26,1.,pwl(vW)); { vec3 nx=dFdx(N),ny=dFdy(N);');
    }
    return p0.call(this, v, f, ...z); };
  Renderer.prototype.common = function (p) { c0.call(this, p); const u = p.u; if (!u.uPw) return; const dm = this.dimv ?? 1; u4[0] = NI.R; u4[1] = NI.AMB * (.62 + .38 * dm); u4[2] = this.time % 60; u4[3] = NI.MOON * (.62 + .38 * dm); this.gl.uniform4fv(u.uPw, u4); if (u.uKp) { for (let i = 0; i < 3; i++) { const q = NI.keep[i]; u6[i * 4] = q ? q[0] : 999; u6[i * 4 + 1] = q ? q[1] : 999; } this.gl.uniform4fv(u.uKp, u6); } };
  // the mist has no light of its own either
  Renderer.prototype.airPass = function (...a) { const k = Street.k; if (NI.R < 900) Street.k = lerp(.30, 1, NI.k); try { return a0.apply(this, a); } finally { Street.k = k; } };
}
NI.AMB = .50; NI.MOON = .42;
// ---- signs over the gates run on a small battery until then; machines wake one after another ----
{ const l0 = View.load, s0 = View.scene, DIM = { tint: [0, 0, 0, .004] }; let set = new Set(), late = new Set();
  View.load = function* (R, mk) { yield* l0.call(this, R, mk); for (const g of this.gates || []) for (const m of g) set.add(m); if (this.jumpM) set.add(this.jumpM[1]); for (const o of [this.pkOn]) for (const k in o || {}) if (k !== 'second') late.add(o[k]); };
  View.scene = function (dt) { if (NI.R > 900 || G.mode === 'menu') return s0.call(this, dt); const R = this.R, d = R.draw; R.draw = function (m, x, o) { if (set.has(m) && !(o && o.tint)) o = { ...o, tint: DIM.tint }; else if (late.has(m) && NI.lv(x[12], x[14]) < .5) o = DKU; return d.call(R, m, x, o); }; try { s0.call(this, dt); } finally { R.draw = d; } }; }
// ---- what looks back at you out of the dark ----
{ const a0 = FOE.arms; FOE.arms = function (z, b, S, dt) { a0.call(this, z, b, S, dt); const V = View, e = V.cam.eye, d = hypot(z.x - e[0], z.z - e[2]); if (d > 40 || !b[2]) return; const w = z.st === 6 || z.st === 7 ? 1 : 1 - NI.lv(z.x, z.z, 0); if (w < .05) return; const near = clamp(d / 12, .55, 1.7), hot = z.id % 5 === 0 ? [1, .30, .10] : [1, .74, .30]; for (const s of [-1, 1]) { const p = M.pt(b[2], s * .0317, 1.6458, -.100); V.R.part(p[0], p[1], p[2], .017 * near, ...hot, .95 * w, 0, 0, 0, 0); V.R.part(p[0], p[1], p[2], .060 * near, ...hot, .36 * w, 0, 0, 0, 0); } }; }
// ---- the switch: a deep hum that climbs, relays falling in one after another as the light goes past, tubes that stutter ----
FX.pwhum = (s, t, at) => { const o = at(1, .35); for (const [f, v] of [[50, .55], [100, .34], [150, .16], [303, .06]]) s.tone(o, t, 5.4, f * .55, v, f > 120 ? 'sawtooth' : 'sine', f, 1.1); s.noise(o, t, 4.6, 180, .22, 'lowpass', 520, 1); s.noise(o, t + .02, .5, 90, .9, 'lowpass', 40); };
FX.pwclunk = (s, t, at) => { const o = at(1, .4); s.noise(o, t, .035, 1500, 1, 'bandpass', 500, 2); s.tone(o, t, .16, 92, .9, 'triangle', 44); s.noise(o, t + .055, .022, 2600, .5, 'bandpass', 1300, 3); s.tone(o, t + .05, .5, 100, .10, 'sawtooth', 100, .05); };
FX.pwtube = (s, t, at) => { const o = at(.55, .25); for (const k of [0, .07, .19, .24, .41]) { s.noise(o, t + k, .018, 3400, .7, 'highpass', 2400, 1); s.tone(o, t + k, .05, 120, .22, 'sawtooth', 118); } s.tone(o, t + .5, .7, 120, .10, 'sawtooth', 120, .1); };
{ const p0 = G.setPower, SP = [[25, 25], [33, 22], [16.5, 14], [0, 26], [0, 8], [34, 8], [-15, 12], [33, -14], [0, 34], [-10, -10], [-33, 30], [8, -30], [-33, 6], [-33, 43], [-32, -14], [-34, -36]];
  G.setPower = function (me) { const was = this.pow; p0.call(this, me); if (was || !this.pow || this.t < 3) return; Snd.play('pwhum'); SP.forEach(([x, z], i) => { const u = Math.pow(Math.max(0, hypot(x - NI.X, z - NI.Z) - 1) / NI.FAR, 1 / .9) * NI.T; this.later(u + .12, () => { if (!this.pow) return; Snd.play('pwclunk', x, z); if (i % 2) Snd.play('pwtube', x, z); }); }); }; }
