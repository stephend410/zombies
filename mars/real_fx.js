// Smoke, fire and blasts: smoke that has a lit side and holes in it, so what stands behind keeps its colours; fire that burns out from the edges; everything soft where it meets a wall or the ground.
const RFX = {
  UNI: 'uniform highp sampler2D uPD; uniform vec4 uPQ,uPS; uniform vec4 uLp[8],uLc[8];',
  patch(x) {
    const S = (a, b, n) => { x = RL.sub(x, a, b, n); };
    if (x.includes('flat out int k; out vec3 w;') && x.includes('int(aD.w+.5)')) { // where each puff stands
      S('flat out int k; out vec3 w;', 'flat out int k; out vec3 w; flat out float sd,sz; out float vz; flat out vec3 hot; uniform vec4 uLp[8],uLc[8];', 'puff out');
      S('if(k==2||k>=5){ vec4 lm=', 'sd=fract(aD.x*.6180+s*.37+aB.x*3.1); sz=s; hot=vec3(0.); if(k==2) for(int i=0;i<4;i++){ if(uLc[i].w<0.) continue; vec3 L=uLp[i].xyz-p; float d2=dot(L,L),r2=max(uLp[i].w*uLp[i].w,1e-4); if(d2<r2) hot+=uLc[i].rgb*pow(max(1.-d2/r2,0.),2.)*.30/(2.2+d2); } if(k==2||k>=5&&k!=14){ vec4 lm=', 'puff light');
      S('(k==2?vec3(.10,.12,.15):vec3(.30,.32,.35))', '(k==2?vec3(.085,.092,.105):vec3(.30,.32,.35))', 'puff grey');
      S('gl_Position=uVP*vec4(p,1.);', 'gl_Position=uVP*vec4(p,1.); vz=gl_Position.w;', 'puff depth'); return x; }
    if (x.includes('flat in int k; in vec3 w; out vec4 o; uniform float uTime;') && x.includes('else if(k==2){')) {
      S('flat in int k; in vec3 w;', 'flat in int k; in vec3 w; flat in float sd,sz; in float vz; flat in vec3 hot; uniform highp sampler2D uPD; uniform vec4 uPQ,uPS;', 'puff in');
      S('void main(){ float r=length(q),a=0.; vec3 l=c.rgb; float add=0.;', `float soft(){ if(uPS.x<.5) return 1.; vec2 s=gl_FragCoord.xy/uPQ.xy; float d=texelFetch(uPD,ivec2(gl_FragCoord.xy),0).r; if(d<.0605) return 1.; float z=uPQ.z/(uPQ.w-d); return clamp((z-vz)/(.12+sz*.55),0.,1.); }
void main(){ float r=length(q),a=0.; vec3 l=c.rgb; float add=0.;
 if(k==14){ float g=clamp(1.-c.a,0.,1.); vec2 u=q*(1.35+sd*.4)+sd*37.; float z=n(u+vec2(0.,-g*1.1))*.52+n(u*2.3-vec2(0.,g*2.2))*.30+n(u*5.1+sd*9.)*.18; float b=1.-r*r; float f=b*1.05+(z-.5)*1.5-g*1.55; a=smoothstep(.02,.34,f)*smoothstep(1.,.80,r)*soft(); if(a<.004) discard; float h=clamp(f*1.05+.12-g*.55,0.,1.)+.55*exp(-g*11.); vec3 e=mix(vec3(.10,.026,.006),vec3(.50,.165,.016),smoothstep(.06,.46,h)); e=mix(e,vec3(.72,.385,.060),smoothstep(.44,.80,h)); e=mix(e,vec3(.90,.72,.30),smoothstep(.82,1.16,h)); float dk=(1.-smoothstep(.02,.34,h))*smoothstep(.04,.5,g); o=vec4(e*c.rgb*a*(1.-dk*.86),a*mix(.80,.92,dk)); return; }`, 'fire');
      S(/else if\(k==2\)\{[^}]*\}/, `else if(k==2){ vec2 u=q*1.5+sd*41.; float z=n(u+w.xz*.12)*.50+n(u*2.4+vec2(sd*7.,-uTime*.16))*.31+n(u*5.3+3.)*.19, b=1.-r*r, thick=smoothstep(.16,.62,c.a); float er=mix(.62,.34,thick); a=smoothstep(er-.34,er+.42,b*.80+(z-.5)*1.25+.12)*smoothstep(1.,.62,r); a*=soft();
  float e=.09; float zx=n((q+vec2(e,0.))*1.5+sd*41.+w.xz*.12)-n((q-vec2(e,0.))*1.5+sd*41.+w.xz*.12),zy=n((q+vec2(0.,e))*1.5+sd*41.+w.xz*.12)-n((q-vec2(0.,e))*1.5+sd*41.+w.xz*.12); vec3 N=normalize(vec3(q*.75-vec2(zx,zy)*2.6,sqrt(max(b,.05)))); float up=N.y*.5+.5; l*=mix(.50,1.62,up*up)*(.80+.45*z); l+=hot*(.35+.65*N.z)*(.10+max(c.r,max(c.g,c.b))*.0+.12); a*=mix(1.,.60,thick); }`, 'smoke');
      S('a*=c.a; if(a<.004) discard;', 'if(k==0&&sz>.35||k==4) a*=soft(); a*=c.a; if(a<.004) discard;', 'soft glow'); }
    return x;
  },
  L: [],
  // a blast: a white core for two frames, a ball of fire that tears open and goes out from the edges, embers, and thin smoke that lifts and lets the street show through
  add(x, y, z, r, soft) { if (soft) return; const L = this.L; L.push({ x, y, z, r, t: 0, s: Math.random() * 50, g: World.H(x, z, y) }); if (L.length > 7) L.shift(); },
  tick(dt) { for (const b of this.L) b.t += dt; if (this.L.length && this.L[0].t > 4.6) this.L.shift(); },
  draw(R) { const h = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }, low = Cfg.quality === 'Smooth', P = R.eye || [0, 0, 0];
    for (const b of this.L) { const t = b.t, S = clamp(b.r / 5.2, .35, 1.3), n = low ? 7 : 13;
      if (t < 1.0) for (let i = 0; i < n; i++) { const a = h(i, b.s) * TAU, u = h(i, b.s + 3), v = h(i, b.s + 7), l = .34 + .52 * h(i, b.s + 5), g = t / l; if (g >= 1) continue; const e = (1 - Math.exp(-t * 7)) * (.35 + u * 1.55) * S, y = b.y + .15 + (1 - Math.exp(-t * 6)) * v * 1.5 * S + t * t * 1.1; R.part(b.x + Math.cos(a) * e, y, b.z + Math.sin(a) * e, (.42 + .95 * (1 - Math.exp(-t * 9)) * (.65 + .5 * h(i, b.s + 9))) * S, 1, 1, 1, 1 - g, a, 0, 0, 14); }
      if (t > .12 && t < 3.2) for (let i = 0; i < (low ? 5 : 8); i++) { const a = h(i, b.s + 21) * TAU, u = h(i, b.s + 23), v = h(i, b.s + 27), l = 1.5 + 1.5 * h(i, b.s + 25), T = t - .12, g = T / l; if (g >= 1) continue; const e = (1 - Math.exp(-T * 2.2)) * (.5 + u * 1.9) * S, y = b.y + .2 + (1 - Math.exp(-T * 1.5)) * (.4 + v * 2.1) * S + T * .28, w = .62 + v * .30; R.part(b.x + Math.cos(a) * e + T * .12, y, b.z + Math.sin(a) * e, (.55 + (1 - Math.exp(-T * 1.4)) * 1.35 + T * .16) * S, w, w * .92, w * .83, .21 * Math.min(1, T * 4) * Math.pow(1 - g, 1.3), a + T * (u - .5) * .5, 0, 0, 2); }
      if (t < 1.7) for (let i = 0; i < (low ? 10 : 22); i++) { const a = h(i, b.s + 41) * TAU, u = h(i, b.s + 43), v = h(i, b.s + 47), l = .6 + 1.1 * h(i, b.s + 45); if (t > l) continue; const e = (1 - Math.exp(-t * 2.6)) * (1 + u * 3.4) * S, y = Math.max(b.g + .03, b.y + .3 + v * 5.2 * S * t - 4.2 * t * t); R.part(b.x + Math.cos(a) * e, y, b.z + Math.sin(a) * e, .018 + .02 * u, 1, .46 + .3 * u, .12, (1 - t / l) * (.6 + .4 * Math.sin(t * 40 + i)), 0, 0, 0, 0); } } },
};
{ const p0 = Renderer.prototype.prog, u0 = Renderer.prototype.use, b0 = G.boom, r0 = Renderer.prototype.render; Renderer.prototype.prog = function (v, f, ...a) { if (typeof v === 'string' && v.includes('int(aD.w+.5)') && typeof f === 'string' && !v.includes('//' + RFX.UNI)) f += '\n//' + RFX.UNI + '\n'; return p0.call(this, v, f, ...a); };
  Renderer.prototype.use = function (n) { const p = u0.call(this, n); if (n === 'part' && p.u.uLp) { const g = this.gl; g.uniform4fv(p.u.uLp, this.lp); g.uniform4fv(p.u.uLc, this.lc); } return p; };
  // the older blast keeps its sound, its push, its light, sparks and stones; its fire and smoke are taken out
  G.boom = function (x, y, z, r, dmg, mine, soft) { const P = this.parts, n = P.length, l0 = this.later; let hold = 0; if (!soft && l0) this.later = function (t, f) { if (!hold && t > .1 && t < .25) { hold = 1; return; } return l0.call(this, t, f); }; try { b0.call(this, x, y, z, r, dmg, mine, soft); } finally { if (!soft && l0) this.later = l0; } if (soft) return; let k = Math.min(n, P.length); for (let i = k; i < P.length; i++) { const q = P[i], cut = q.k === 2 || q.k === 0 && q.l > .2 && q.s > .2; if (!cut) P[k++] = q; } P.length = k; RFX.add(x, y, z, r, soft); };
  const s0 = View.scene; View.scene = function (dt) { const v = s0.call(this, dt); RFX.tick(dt); RFX.draw(this.R); return v; }; }
