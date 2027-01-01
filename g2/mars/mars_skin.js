// The upgrade look on Mars: the gun turned to black meteor rock, chipped down to raw iron on its edges, split by cracks with cold light moving inside.
// This sun would turn black rock tan, so the light that falls on it is held down until mostly the glints are left (mRk).
// It is worked out from the shape of whatever it is put on, so it fits any part of any gun.
{ const p0 = Renderer.prototype.prog, A = 'if(vT.a<0.){ float k=pow(', LC = 'vec3 c=light(vW,N,alb,clamp(ro,.05,1.),me,wet,em,gl_FragCoord.xy);'; Renderer.prototype.prog = function (v, f, ...a) { if (typeof f === 'string' && f.includes(A)) f = f.replace(A, `if(vT.a<-.5&&vG<.01&&vT.r+vT.g+vT.b>.9){ float L=floor(.5-vT.a); vec3 nq=abs(normalize(vQ)); vec2 p=nq.y>.62?vO.zx:nq.z>.62?vO.xy:vec2(vO.z,vO.y); vec4 tn=texture(uTex,vec3(p*2.1+.2,8.)),tf=texture(uTex,vec3(p*9.,0.)),tm=texture(uTex,vec3(p*5.3+.4,8.));
  // the rock breaks into plates; q runs through the whole gun, so a crack carries on round a corner
  vec3 q=vO*vec3(21.,24.,13.)+vec3(3.1,7.7,1.3); q+=.40*vec3(sin(q.y*2.1+q.z*1.7),sin(q.z*2.3+q.x*1.7),sin(q.x*2.3+q.y*1.9)); q+=(tm.xyz-.5)*.34+(tf.xyz-.5)*.10; vec3 c0=floor(q-.5),bc=vec3(0.); float d1=9.,d2=9.;
  for(int i=0;i<8;i++){ vec3 c=c0+vec3(i&1,(i>>1)&1,i>>2); vec3 h=fract(sin(vec3(dot(c,vec3(127.1,311.7,74.7)),dot(c,vec3(269.5,183.3,246.1)),dot(c,vec3(113.5,271.9,124.6))))*43758.5); float d=length(q-c-.18-.64*h); if(d<d1){ d2=d1; d1=d; bc=h; } else if(d<d2) d2=d; }
  float e=d2-d1, nx0=sin(q.x*1.3+q.z*.9+2.)*.5+sin(q.y*1.1-q.z*1.4)*.5, act=smoothstep(-.35,.45,nx0+(tn.w-.5)*1.2), wd=.006+.042*act*smoothstep(.30,.66,tm.w), aa=min(length(vec2(dFdx(e),dFdy(e))),.2); float cr=1.-smoothstep(wd-aa*.4,wd+aa*.8+.008,e), lip=1.-smoothstep(wd,wd+.20,e);
  float wr=smoothstep(.66,.84,tf.w*.62+tm.w*.42)*.55*smoothstep(.02,.12,e);
  // plates stand at their own height, pitted like something that fell through the air
  float pit=smoothstep(.36,.24,tm.z)*.5+smoothstep(.40,.20,tf.w)*.35; { vec3 T1=abs(N.y)>.95?vec3(1,0,0):normalize(cross(vec3(0,1,0),N)),B1=cross(N,T1); vec2 tl=(bc.xy-.5)*.34+(tn.xy-.5)*.55+((tf.xy-.5)*.75+(tm.xy-.5)*.5)*(1.-smoothstep(.0008,.004,length(fwidth(vO)))); N=normalize(N+T1*tl.x+B1*tl.y); }
  alb=vec3(.020,.021,.026)*(.55+.9*bc.y)*(.5+tf.z)*(1.-pit*.6); alb=mix(alb,vec3(.15,.165,.20)*(.6+.6*tf.z),wr); ro=mix(.44+.24*bc.z+tf.z*.14,.36,wr); me=mix(.06,.95,wr); alb*=1.-cr*.9;
  // the light: ice blue and violet drifting past each other, never everywhere at once
  float w1=texture(uTex,vec3(vec2(vO.z*.9+vO.x*.5,vO.y*1.3)+vec2(uTime*.021,uTime*.008),8.)).w, w2=texture(uTex,vec3(vec2(vO.z*2.3,vO.y*2.9+vO.x)-vec2(uTime*.030,-uTime*.013),8.)).x; float mv=smoothstep(.34,.66,w1*.6+w2*.4), sw=pow(.5+.5*sin(vO.z*9.+vO.y*6.-uTime*.9+bc.x*1.6),3.);
  vec3 hot=mix(vec3(.10,.52,1.),vec3(.40,.10,1.),smoothstep(.36,.62,w2+(bc.y-.5)*.25)); float pw=(.40+.22*L)*(.30+.70*mv)*(.55+.75*sw); float core=1.-smoothstep(0.,wd*.8+aa,e);
  em+=(hot*(cr*.95+lip*lip*.10)+vec3(.45,.62,1.)*core*.22)*pw*(.05+.95*act)*mix(.30,.85,smoothstep(.12,.50,length(uEye-vW))); mRk=1.-wr*.35; }
 else ` + A).replace('void main(){', 'float mRk=0.; void main(){').replace(LC, LC + ` if(mRk>0.){ vec3 l=max(c-em,vec3(0.)); float y=dot(l,vec3(.3,.5,.2)); l=mix(l,vec3(y)*vec3(.90,.98,1.18),.72); c=em+l*mix(1.,.17+.36*smoothstep(.02,.42,y),mRk); }`); return p0.call(this, v, f, ...a); }; }
// ... and what comes out of it: the same cold colors at the muzzle and on the way out, instead of orange
LVCSS.splice(0, 4, '', '#9fd4ff', '#a8b4ff', '#c79bff');
{ const fl0 = G.flash; G.flash = function (m, g, up) { const n = this.parts.length, l = this.lights.length; const r = fl0.call(this, m, g, up); if (up) { const c = Math.random() < .5 ? [.30, .66, 1] : [.56, .34, 1]; for (let i = l; i < this.lights.length; i++) this.lights[i].c = c.map(v => v * .95); for (let i = n; i < this.parts.length; i++) if (this.parts[i].k === 3) this.parts[i].c = c; } return r; }; }
