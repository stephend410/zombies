// The renderer: WebGL2, one sun with shadows, a light map for lamps, instanced bodies, particles and a glow pass.
const SUN = (() => { const v = [-.80, .40, -.46], l = hypot(...v); return v.map(a => a / l); })();
const GLSL_LIGHT = `
uniform highp sampler2DShadow uShadow; uniform sampler2D uSky; uniform sampler2D uLM;
uniform mat4 uSM; uniform vec3 uEye; uniform vec3 uSun; uniform vec4 uLMR; uniform vec4 uLp[6]; uniform vec4 uLc[6]; uniform vec4 uMood; uniform float uTime;
vec3 skyc(vec3 d, float l){ return textureLod(uSky, vec2(atan(d.x,-d.z)/6.2831853+.5, .5-asin(clamp(d.y,-1.,1.))/3.1415927), l).rgb; }
float shade(vec3 p, vec3 n){ vec4 s=uSM*vec4(p+n*.07,1.); vec3 q=s.xyz*.5+.5; if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.) return 1.; q.z-=.0012; vec2 e=1.1/vec2(textureSize(uShadow,0));
 float a=texture(uShadow,vec3(q.xy+vec2(-.7,-.3)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(.3,-.7)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(.7,.3)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(-.3,.7)*e,q.z)); vec2 f=smoothstep(.5,.42,abs(q.xy-.5)); return mix(1.,a*.25,f.x*f.y); }
vec3 light(vec3 p, vec3 n, vec3 alb, float gloss, float ao, vec3 em){
 vec3 V=normalize(uEye-p); vec4 lm=texture(uLM,(p.xz+n.xz*.6-uLMR.xy)*uLMR.zw); float open=lm.a; float sh=shade(p,n); float nl=max(dot(n,uSun),0.);
 vec3 c=vec3(1.45,.78,.47)*2.0*nl*sh;
 vec3 amb=mix(vec3(.50,.27,.30),vec3(.40,.44,.86),n.y*.5+.5)*(.30+.62*open)*ao;
 c+=amb; c+=lm.rgb*3.*(.65+.35*ao)*smoothstep(9.,1.,p.y);
 for(int i=0;i<6;i++){ if(uLc[i].w<=0.) continue; vec3 L=uLp[i].xyz-p; float d=length(L); L/=d; float at=max(0.,1.-d/uLp[i].w); c+=uLc[i].rgb*at*at*(max(dot(n,L),0.)*.8+.2); }
 vec3 r=alb*c; vec3 H=normalize(V+uSun); float sp=pow(max(dot(n,H),0.),mix(12.,90.,gloss)); float fr=pow(1.-max(dot(n,V),0.),4.);
 r+=vec3(1.5,.85,.55)*sp*gloss*nl*sh*1.6; r+=skyc(reflect(-V,n),4.)*(fr*.55+.10)*gloss*(.3+.7*open)*ao*1.4; r+=alb*vec3(1.1,.55,.5)*fr*.35*ao*open;
 return r+em; }
vec3 fog(vec3 c, vec3 p){ vec3 d=p-uEye; float l=length(d); d/=l; float f=1.-exp(-pow(l*uMood.x,1.5)); f*=1.-.45*smoothstep(1.,14.,p.y); vec3 fc=skyc(normalize(vec3(d.x,.03+max(d.y,0.),d.z)),5.); return mix(c,fc*fc*1.25,f*.92); }
vec3 tone(vec3 x){ x*=uMood.y; x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return pow(clamp(x,0.,1.),vec3(1./2.2)); }`;
const VS = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aE; layout(location=4) in vec3 aS;
uniform mat4 uVP; uniform mat4 uM; uniform highp sampler2D uB; uniform int uRow; uniform vec4 uTint; uniform vec4 uBig;
out vec3 vW,vO,vN,vC; out vec2 vUV; out float vG,vA; flat out int vM; flat out vec4 vT;
#ifdef SKIN
mat4 bn(int b,int r){ vec4 a=texelFetch(uB,ivec2(b*3,r),0),c=texelFetch(uB,ivec2(b*3+1,r),0),d=texelFetch(uB,ivec2(b*3+2,r),0); return transpose(mat4(a,c,d,vec4(0,0,0,1))); }
#endif
void main(){ mat4 m=uM; vT=uTint;
#ifdef SKIN
 int r=uRow+gl_InstanceID; float bw=aS.z/255.; m=bn(int(aS.x+.5),r)*bw+bn(int(aS.y+.5),r)*(1.-bw); vT=texelFetch(uB,ivec2(36,r),0);
#endif
 vec4 w=m*vec4(aP,1.); vW=w.xyz; vO=aP; vN=mat3(m)*aN; vC=pow(aC,vec3(2.2)); vM=int(aE.x+.5); vG=aE.y/255.; vA=aE.z/255.; vUV=aS.xy/255.;
 gl_Position=uVP*w; }`;
const FS = `
in vec3 vW,vO,vN,vC; in vec2 vUV; in float vG,vA; flat in int vM; flat in vec4 vT; out vec4 o;
uniform mediump sampler2DArray uTex; uniform sampler2D uSign; uniform float uScale;
const float SC[12]=float[12](1.2,.22,.5,.42,.45,.36,2.6,.6,.8,1.,2.4,1.);
void main(){ vec3 N=normalize(vN),n0=abs(normalize(cross(dFdx(vO),dFdy(vO)))); int mt=vM; vec3 alb=vC; float gl=.12; vec3 em=vec3(0.);
 vec2 uv=n0.y>n0.x&&n0.y>n0.z?vO.xz*vec2(1.,-1.):n0.x>n0.z?vec2(-vO.z,vO.y):vO.xy; 
 if(mt==9){ alb=texture(uSign,vUV).rgb; alb*=alb; gl=.25; em=alb*vG*2.6; }
 else { int ly=mt>8?0:mt; vec4 t=texture(uTex,vec3(uv*SC[mt]*uScale,float(ly))); vec2 b=(t.xy-.5)*2.; float br=t.z*2.;
  if(mt==1){ vec4 t2=texture(uTex,vec3(uv*.031,8.)); alb*=mix(vec3(.56,.50,.58),vec3(.86,.80,.80),t2.w); alb*=br; b*=.9; gl=.28*(1.-t.w); }
  else if(mt==3||mt==4){ float rs=smoothstep(.1,.9,t.w*1.15); alb=mix(alb,mix(vec3(.19,.055,.022),vec3(.36,.13,.05),fract(br*3.)),rs*.86)*br; gl=mix(.5,.05,rs); }
  else if(mt==7){ alb*=br; gl=.7; b*=.8; } else if(mt==10){ alb*=mix(1.,br,.5); gl=.85; b*=.25; } else if(mt==11){ alb*=mix(1.,br,.25); gl=.62; b*=.08; }
  else if(mt==6){ alb*=mix(br,br*.62,t.w*.6); gl=.03; b*=.7; } else { alb*=br; gl=mt==2?.14:.1; }
  vec3 T=abs(N.y)>.95?vec3(1,0,0):normalize(cross(vec3(0,1,0),N)),B=cross(N,T); N=normalize(N+T*b.x*.8+B*b.y*.8); em=vC*vG*3.2; }
 alb=mix(alb,vT.rgb,vT.a); vec3 c=light(vW,N,alb,gl,vA,em); 
#ifdef VIEW
 o=vec4(tone(c),1.);
#else
 o=vec4(tone(fog(c,vW)),1.);
#endif
}`;
const FSQ = `out vec2 uv; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); uv=p*.5+.5; gl_Position=vec4(p,DEPTH,1.); }`;
const SKYGEN = `in vec2 uv; out vec4 o; uniform vec3 uSun;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,v=0.; for(int i=0;i<6;i++){ v+=a*n(p); p=p*2.03+7.1; a*=.5; } return v; }
void main(){ float az=(uv.x-.5)*6.2831853, el=(.5-uv.y)*3.1415927; vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)); float e=max(d.y,0.);
 vec3 c=mix(vec3(1.,.60,.40),vec3(.90,.47,.44),smoothstep(0.,.13,e)); c=mix(c,vec3(.50,.32,.48),smoothstep(.08,.34,e)); c=mix(c,vec3(.20,.18,.42),smoothstep(.28,.62,e)); c=mix(c,vec3(.085,.09,.25),smoothstep(.55,1.,e));
 float s=max(dot(d,uSun),0.); float away=.5-.5*dot(normalize(d.xz),normalize(uSun.xz)); c=mix(c,c*vec3(.72,.66,.95),away*(1.-smoothstep(.0,.6,e)*.6));
 float st=pow(h(floor(d.xz/(d.y+.4)*260.)),190.)*smoothstep(.3,.7,e); c+=st*1.3;
 // the broken moon, split in two with a trail of rubble
 vec3 md=normalize(vec3(.52,.47,-.72)),mr=normalize(cross(vec3(0,1,0),md)),mu=cross(md,mr); vec2 m=vec2(dot(d,mr),dot(d,mu))/.165; if(dot(d,md)>0.){ float ca=.82,sa=.57; vec2 q=vec2(m.x*ca-m.y*sa,m.x*sa+m.y*ca); float jag=(fb(vec2(q.y*3.,3.))-.5)*.34; float side=q.x-jag; vec2 a=q+vec2(.09,.03),b=q-vec2(.13,-.07); float A=(1.-smoothstep(.985,1.,length(a)))*(1.-smoothstep(-.035,-.02,side+.05)),B=(1.-smoothstep(.985,1.,length(b)))*smoothstep(.09,.105,side); float f=max(A,B); vec2 g=A>B?a:b; float cr=fb(g*3.2+4.),lit=smoothstep(-.9,.9,dot(normalize(vec3(g,sqrt(max(0.,1.-dot(g,g))))),normalize(vec3(-.75,-.1,.6))));
  vec3 mc=mix(vec3(.62,.42,.55),vec3(1.,.87,.80),lit)*(.72+.42*cr); c=mix(c,mc,f*.9*smoothstep(-.02,.2,e)); 
  for(int i=0;i<16;i++){ float k=float(i); vec2 r=vec2((h(vec2(k,1.))-.5)*.35,(h(vec2(k,2.))-.5)*2.6); r.x+=.05+r.y*r.y*.12*sign(r.x); float R=.015+.05*h(vec2(k,3.)); float w=1.-smoothstep(R*.8,R,length((q-r)*vec2(1.,1.3))+(.5-fb(q*22.+k))*.03); c=mix(c,vec3(.93,.76,.74),w*.85); }
  c+=vec3(.5,.32,.36)*.18*exp(-max(length(m)-1.,0.)*2.2)*(1.-f); }
 vec2 cp=vec2(az*2.6,e*17.); float cl=smoothstep(.50,.80,fb(cp*vec2(.9,1.)+fb(cp*.7)*1.1)); float lit=pow(s,3.); vec3 cc=mix(vec3(.50,.27,.42),vec3(1.,.62,.42),.35+.65*lit); cc=mix(cc,vec3(.24,.17,.36),smoothstep(.12,.55,e)); c=mix(c,cc,cl*.72*smoothstep(.0,.06,e)*(1.-smoothstep(.42,.75,e)));
 c+=vec3(1.,.55,.3)*(pow(s,10.)*.32+pow(s,120.)*.45); c=mix(c,vec3(1.,.96,.84),smoothstep(.9975,.9983,s));
 // far away salt spires on the horizon
 float sp=.012+.028*pow(n(vec2(az*9.,1.)),2.)+.06*pow(n(vec2(az*26.,4.)),7.)+.012*n(vec2(az*70.,9.)); vec3 far=mix(vec3(.55,.27,.38),vec3(.95,.47,.36),pow(s,4.)); c=mix(far,c,smoothstep(sp-.0015,sp+.0015,d.y)); if(d.y<0.) c=mix(vec3(.62,.36,.44),far,exp(d.y*30.)); o=vec4(clamp(c,0.,1.),1.); }`;
const PVS = `layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aD; uniform mat4 uVP; uniform vec3 uEye,uR,uU; out vec2 q; out vec4 c; flat out int k; out vec3 w;
void main(){ q=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.); k=int(aD.w+.5); c=aB; vec3 p=aA.xyz; float s=aA.w; 
 if(k==1){ vec3 d=aD.xyz; vec3 sd=normalize(cross(d,uEye-p)+vec3(1e-5)); p+=d*q.x*.5+sd*q.y*s; } else if(k==4){ p+=vec3(q.x*s,.03,q.y*s); } else { float a=aD.x,ca=cos(a),sa=sin(a); vec2 r=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca)*s; p+=uR*r.x+uU*r.y; }
 w=p; gl_Position=uVP*vec4(p,1.); }`;
const PFS = `in vec2 q; in vec4 c; flat in int k; in vec3 w; out vec4 o; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(q),a=0.; vec3 l=c.rgb; float add=0.; 
 if(k==0){ a=pow(max(0.,1.-r),2.); add=1.; } else if(k==1){ a=(1.-q.y*q.y)*(1.-abs(q.x)*.6); add=1.; } else if(k==2){ float z=n(q*2.2+c.a*3.+w.xz*.3)*.6+n(q*5.+7.)*.4; a=smoothstep(1.,.15,r+z*.55)*.85; l*=.8+z*.45; } else if(k==3){ float t=atan(q.y,q.x); float sp=.45+.55*pow(abs(cos(t*3.+c.a*20.)),6.); a=smoothstep(sp,sp*.1,r); l=mix(l,vec3(1.,.97,.85),smoothstep(.45,0.,r)); add=1.; } else if(k==4){ a=smoothstep(.98,.85,r)*smoothstep(.55,.9,r); add=1.; } else if(k==6){ float z=n(q*3.+w.xz*2.); a=smoothstep(.95,.7,r+z*.45); } else { a=step(abs(q.x)+abs(q.y),1.); l*=q.y>q.x?1.2:.75; }
 a*=c.a; if(a<.004) discard; o=vec4(l*a,a*(1.-add)); }`;
class Renderer {
  constructor(gl, q = {}) {
    this.gl = gl; this.out = null; this.scale = 1; this.lp = new Float32Array(24); this.lc = new Float32Array(24); this.lights = []; this.q = { shadow: 2048, msaa: 4, bloom: true, ...q };
    this.list = []; this.view = []; this.skins = new Map(); this.NB = 96; this.bones = new Float32Array(37 * 4 * this.NB); this.nb = 0; this.VP = M.id(); this.P = M.id(); this.V = M.id(); this.SV = M.id(); this.SM = M.id(); this.VVP = M.id(); this.time = 0;
    this.maxP = 1400; this.pd = new Float32Array(this.maxP * 12); this.np = 0; this.post = { hurt: 0, warp: 0, grey: 0, flash: [1, 1, 1, 0] }; this.stats = { tris: 0, calls: 0 };
    const H = '#version 300 es\nprecision highp float;precision highp int;\n';
    this.pr = {
      solid: this.prog(H + VS, H + GLSL_LIGHT + FS), skin: this.prog(H + '#define SKIN\n' + VS, H + GLSL_LIGHT + FS), view: this.prog(H + VS, H + '#define VIEW\n' + GLSL_LIGHT + FS),
      dsolid: this.prog(H + VS, H + 'void main(){}'), dskin: this.prog(H + '#define SKIN\n' + VS, H + 'void main(){}'),
      sky: this.prog(H + FSQ.replace('DEPTH', '1.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uSky; uniform vec3 uR,uU,uF; uniform vec2 uT; uniform vec4 uMood; void main(){ vec2 p=uv*2.-1.; vec3 d=normalize(uF+uR*p.x*uT.x+uU*p.y*uT.y); vec3 c=textureLod(uSky,vec2(atan(d.x,-d.z)/6.2831853+.5,.5-asin(d.y)/3.1415927),0.).rgb; o=vec4(c,1.); }`),
      gen: this.prog(H + FSQ.replace('DEPTH', '0.'), H + SKYGEN), part: this.prog(H + PVS, H + PFS),
      down: this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; void main(){ vec3 c=texture(uA,uv+uPx*vec2(-1,-1)).rgb+texture(uA,uv+uPx*vec2(1,-1)).rgb+texture(uA,uv+uPx*vec2(-1,1)).rgb+texture(uA,uv+uPx).rgb; c*=.25; float l=max(c.r,max(c.g,c.b)); float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); o=vec4(c*smoothstep(.80,1.,l+s*.12),1.); }`),
      blur: this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; void main(){ vec3 c=texture(uA,uv).rgb*.227; c+=(texture(uA,uv+uPx*1.385).rgb+texture(uA,uv-uPx*1.385).rgb)*.316; c+=(texture(uA,uv+uPx*3.231).rgb+texture(uA,uv-uPx*3.231).rgb)*.0703; o=vec4(c,1.); }`),
      comp: this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uA,uG; uniform vec4 uFx,uFl; uniform float uTime; void main(){ vec2 d=uv-.5; float r2=dot(d,d); vec2 u=uv+d*r2*uFx.y*.35+vec2(sin(uv.y*18.+uTime*3.),cos(uv.x*16.+uTime*2.6))*.006*uFx.y; vec3 c; float ca=.0012+uFx.x*.006+uFx.y*.004; c.r=texture(uA,u+d*ca).r; c.g=texture(uA,u).g; c.b=texture(uA,u-d*ca).b; vec3 g=texture(uG,u).rgb; c=1.-(1.-c)*(1.-g*.62); float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l),uFx.z); c=mix(vec3(l),c,1.08); c=mix(c,c*c*(3.-2.*c),.28); float v=smoothstep(.95,.25,length(d*vec2(1.,.9))); c*=mix(.62,1.,v); c=mix(c,vec3(.55,.03,.10)*(.4+l),uFx.x*smoothstep(.16,.62,length(d))*.95); c=mix(c,uFl.rgb,uFl.a); float gr=fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.9898,78.233)))*43758.5453); o=vec4(c+(gr-.5)*.018,1.); }`),
    };
    this.evao = gl.createVertexArray(); this.bt = this.tex(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 37, this.NB, 0, gl.RGBA, gl.FLOAT, null);
    this.sh = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, this.q.shadow, this.q.shadow, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.shf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sh, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    // sky, painted once
    this.sky = this.tex(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 2048, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sky, 0); gl.viewport(0, 0, 2048, 1024); gl.disable(gl.DEPTH_TEST); let p = this.use('gen'); gl.uniform3fv(p.u.uSun, SUN); this.full(); gl.bindTexture(gl.TEXTURE_2D, this.sky); gl.generateMipmap(gl.TEXTURE_2D);
    // particles
    this.pvao = gl.createVertexArray(); this.pvb = gl.createBuffer(); gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pvb); gl.bufferData(gl.ARRAY_BUFFER, this.pd.byteLength, gl.DYNAMIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(k, 1); } gl.bindVertexArray(null);
    this.lm = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); this.lmr = [0, 0, 1, 1]; this.sign = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 200, 200, 255]));
    this.w = this.h = 0;
  }
  tex(t, mn, mg) { const gl = this.gl, x = gl.createTexture(); gl.bindTexture(t, x); gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, mn); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, mg); if (mn === gl.NEAREST || mn === gl.LINEAR) { gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); } return x; }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error('Shader: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('Link: ' + gl.getProgramInfoLog(p));
    const u = {}; for (const m of (v + f).matchAll(/uniform\s+(?:\w+\s+)?\w+\s+([^;]+);/g)) for (let n of m[1].split(',')) { n = n.trim().replace(/\[.*/, ''); u[n] = gl.getUniformLocation(p, n); }
    gl.useProgram(p); const S = { uShadow: 0, uSky: 1, uLM: 2, uTex: 3, uSign: 4, uB: 5, uA: 6, uG: 7 }; for (const n in S) if (u[n]) gl.uniform1i(u[n], S[n]); return { p, u };
  }
  use(n) { const p = this.pr[n]; this.gl.useProgram(p.p); return p; }
  full() { const gl = this.gl; gl.bindVertexArray(this.evao); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  setTextures(t) { const gl = this.gl; this.ta = this.tex(gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, t.size, t.size, t.layers, 0, gl.RGBA, gl.UNSIGNED_BYTE, t.data); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  setLightMap(w, h, data, rect) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.lm); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); this.lmr = rect; }
  setSigns(cv) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.sign); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); }
  mesh(m) {
    const gl = this.gl, k = m.pack(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, k.v, gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, k.i, gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 28, 12); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 28, 16); gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, false, 28, 20); gl.vertexAttribPointer(4, 3, gl.UNSIGNED_BYTE, false, 28, 24); for (let a = 0; a < 5; a++) gl.enableVertexAttribArray(a); gl.bindVertexArray(null);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.p[i]); hi[i % 3] = Math.max(hi[i % 3], m.p[i]); }
    return { vao, n: k.n, t: k.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, lo, hi };
  }
  resize(w, h) {
    if (w === this.w && h === this.h) return; const gl = this.gl; this.w = w; this.h = h; for (const k of ['rc', 'rd']) if (this[k]) gl.deleteRenderbuffer(this[k]); for (const k of ['ct', 'b0', 'b1']) if (this[k]) gl.deleteTexture(this[k]);
    this.mf ||= gl.createFramebuffer(); this.cf ||= gl.createFramebuffer(); this.f0 ||= gl.createFramebuffer(); this.f1 ||= gl.createFramebuffer(); const s = Math.min(this.q.msaa, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mf); this.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc);
    this.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Screen buffer not supported');
    const T = (f, a, b) => { const t = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, a, b, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return t; };
    this.bw = Math.max(1, w >> 2); this.bh = Math.max(1, h >> 2); this.ct = T(this.cf, w, h); this.b0 = T(this.f0, this.bw, this.bh); this.b1 = T(this.f1, this.bw, this.bh);
  }
  begin() { this.list.length = 0; this.view.length = 0; this.skins.clear(); this.nb = 0; this.np = 0; this.lights.length = 0; }
  draw(mesh, m, o) { this.list.push({ mesh, m: m.slice(), o }); }
  drawView(mesh, m, o) { this.view.push({ mesh, m: m.slice(), o }); }
  // mats: 12 bone matrices, tint: rgba mix
  skin(mesh, mats, tint) { let l = this.skins.get(mesh); if (!l) this.skins.set(mesh, l = []); l.push(mats, tint); }
  light(x, y, z, r, cr, cg, cb) { this.lights.push([x, y, z, r, cr, cg, cb]); }
  part(x, y, z, s, r, g, b, a, dx, dy, dz, k) { if (this.np >= this.maxP) return; this.pd.set([x, y, z, s, r, g, b, a, dx, dy, dz, k], this.np++ * 12); }
  static(chunks) { this.chunks = chunks; }
  vis(c, vp) { // box against frustum
    for (let s = 0; s < 5; s++) { const ax = s >> 1, sg = s & 1 ? -1 : 1; const a = vp[3] + sg * vp[ax], b = vp[7] + sg * vp[4 + ax], d = vp[11] + sg * vp[8 + ax], e = vp[15] + sg * vp[12 + ax]; if (a * (a > 0 ? c.hi[0] : c.lo[0]) + b * (b > 0 ? c.hi[1] : c.lo[1]) + d * (d > 0 ? c.hi[2] : c.lo[2]) + e < 0) return false; } return true;
  }
  el(m, inst) { const gl = this.gl; gl.bindVertexArray(m.vao); if (inst) gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.t, 0, inst); else gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); this.stats.tris += m.n / 3 * (inst || 1); this.stats.calls++; }
  bind(u, t, x) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(t, x); }
  common(p) { const gl = this.gl, u = p.u; gl.uniformMatrix4fv(u.uSM, false, this.SM); gl.uniform3fv(u.uEye, this.eye); gl.uniform3fv(u.uSun, SUN); gl.uniform4fv(u.uLMR, this.lmr); gl.uniform4fv(u.uLp, this.lp); gl.uniform4fv(u.uLc, this.lc); gl.uniform4fv(u.uMood, this.mood); gl.uniform1f(u.uTime, this.time); }
  objs(p, list) { const gl = this.gl; for (const d of list) { const o = d.o; gl.uniformMatrix4fv(p.u.uM, false, d.m); if (p.u.uTint) gl.uniform4fv(p.u.uTint, o && o.tint || Z4); if (p.u.uScale) gl.uniform1f(p.u.uScale, o && o.scale || 1); this.el(d.mesh); } }
  // cam: {eye, yaw, pitch, roll, fov, vfov}
  render(cam, W, H) {
    const gl = this.gl; this.stats.tris = this.stats.calls = 0; const w = Math.max(64, W * this.scale & ~1), h = Math.max(64, H * this.scale & ~1); this.resize(w, h); this.eye = cam.eye; this.mood = [cam.fog || .0105, cam.exp || .80, 0, 0];
    const asp = W / H; M.persp(this.P, cam.fov, asp, .08, 260); const m = M.trs(M.id(), ...cam.eye, cam.yaw, cam.pitch, cam.roll || 0); M.inv(this.V, m); M.mul(this.VP, this.P, this.V); const R = [m[0], m[1], m[2]], U = [m[4], m[5], m[6]], F = [-m[8], -m[9], -m[10]];
    const L = this.lights.map(l => ({ l, d: hypot(l[0] - cam.eye[0], l[1] - cam.eye[1], l[2] - cam.eye[2]) - l[3] })).sort((a, b) => a.d - b.d); for (let k = 0; k < 6; k++) { const l = L[k] && L[k].l; this.lp.set(l ? l.slice(0, 4) : [0, -99, 0, 1], k * 4); this.lc.set(l ? [l[4], l[5], l[6], 1] : [0, 0, 0, 0], k * 4); }
    // bone rows
    const rows = []; for (const [mesh, l] of this.skins) { const row = this.nb; for (let k = 0; k < l.length; k += 2) { if (this.nb >= this.NB) break; const o = this.nb++ * 148; for (let b = 0; b < 12; b++) { const a = l[k][b]; const q = o + b * 12; this.bones[q] = a[0]; this.bones[q + 1] = a[4]; this.bones[q + 2] = a[8]; this.bones[q + 3] = a[12]; this.bones[q + 4] = a[1]; this.bones[q + 5] = a[5]; this.bones[q + 6] = a[9]; this.bones[q + 7] = a[13]; this.bones[q + 8] = a[2]; this.bones[q + 9] = a[6]; this.bones[q + 10] = a[10]; this.bones[q + 11] = a[14]; } this.bones.set(l[k + 1] || Z4, o + 144); } rows.push([mesh, row, this.nb - row]); }
    this.bind(5, gl.TEXTURE_2D, this.bt); if (this.nb) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 37, this.nb, gl.RGBA, gl.FLOAT, this.bones.subarray(0, this.nb * 148));
    // sun shadows, following the player
    const S = 34, cx = cam.eye[0] + F[0] * S * .55, cz = cam.eye[2] + F[2] * S * .55, yaw = Math.atan2(SUN[0], SUN[2]), pit = -Math.asin(SUN[1]); const lm = M.trs(M.id(), 0, 0, 0, yaw, pit, 0), li = M.inv(M.id(), lm), c = M.pt(li, cx, 0, cz), px = 2 * S / this.q.shadow; c[0] = Math.round(c[0] / px) * px; c[1] = Math.round(c[1] / px) * px; const o = M.ortho(M.id(), c[0] - S, c[0] + S, c[1] - S, c[1] + S, -c[2] - 70, -c[2] + 70); M.mul(this.SM, o, li);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shf); gl.viewport(0, 0, this.q.shadow, this.q.shadow); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); this.bind(0, gl.TEXTURE_2D, null);
    let p = this.use('dsolid'); gl.uniformMatrix4fv(p.u.uVP, false, this.SM); gl.uniformMatrix4fv(p.u.uM, false, ID); for (const k of this.chunks || []) if (this.vis(k, this.SM)) this.el(k); this.objs(p, this.list.filter(d => !(d.o && d.o.noshadow)));
    p = this.use('dskin'); gl.uniformMatrix4fv(p.u.uVP, false, this.SM); for (const [mesh, row, n] of rows) { gl.uniform1i(p.u.uRow, row); this.el(mesh.lod || mesh, n); } gl.disable(gl.POLYGON_OFFSET_FILL);
    // the scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mf); gl.viewport(0, 0, w, h); gl.clearColor(.5, .3, .4, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.bind(0, gl.TEXTURE_2D, this.sh); this.bind(1, gl.TEXTURE_2D, this.sky); this.bind(2, gl.TEXTURE_2D, this.lm); this.bind(3, gl.TEXTURE_2D_ARRAY, this.ta); this.bind(4, gl.TEXTURE_2D, this.sign);
    if (this.view.length) { gl.depthRange(0, .06); p = this.use('view'); this.common(p); const vp = M.mul(this.VVP, M.persp(M.id(), cam.vfov || .95, asp, .02, 10), this.V); gl.uniformMatrix4fv(p.u.uVP, false, vp); this.objs(p, this.view); gl.depthRange(.06, 1); }
    p = this.use('skin'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); gl.uniform1f(p.u.uScale, 1); for (const [mesh, row, n] of rows) { gl.uniform1i(p.u.uRow, row); this.el(mesh, n); }
    p = this.use('solid'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); this.objs(p, this.list); gl.uniformMatrix4fv(p.u.uM, false, ID); gl.uniform4fv(p.u.uTint, Z4); gl.uniform1f(p.u.uScale, 1); for (const k of this.chunks || []) if (this.vis(k, this.VP)) this.el(k);
    gl.depthFunc(gl.LEQUAL); gl.depthMask(false); p = this.use('sky'); const t = Math.tan(cam.fov / 2); gl.uniform3fv(p.u.uR, R); gl.uniform3fv(p.u.uU, U); gl.uniform3fv(p.u.uF, F); gl.uniform2f(p.u.uT, t * asp, t); this.full();
    if (this.np) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); p = this.use('part'); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); gl.uniform3fv(p.u.uEye, cam.eye); gl.uniform3fv(p.u.uR, R); gl.uniform3fv(p.u.uU, U); gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pvb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pd.subarray(0, this.np * 12)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.np); gl.disable(gl.BLEND); }
    gl.depthRange(0, 1); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.mf); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.cf); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    if (this.q.bloom) { gl.viewport(0, 0, this.bw, this.bh); const B = (n, f, tx, x, y) => { const p = this.use(n); gl.bindFramebuffer(gl.FRAMEBUFFER, f); this.bind(6, gl.TEXTURE_2D, tx); gl.uniform2f(p.u.uPx, x, y); this.full(); }; B('down', this.f0, this.ct, 1 / w, 1 / h); for (const k of [1, 2.4]) { B('blur', this.f1, this.b0, k / this.bw, 0); B('blur', this.f0, this.b1, 0, k / this.bh); } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.out); gl.viewport(0, 0, W, H); p = this.use('comp'); this.bind(6, gl.TEXTURE_2D, this.ct); this.bind(7, gl.TEXTURE_2D, this.b0); gl.uniform4f(p.u.uFx, this.post.hurt, this.post.warp, this.post.grey, 0); gl.uniform4fv(p.u.uFl, this.post.flash); gl.uniform1f(p.u.uTime, this.time % 100); this.full();
    this.bind(6, gl.TEXTURE_2D, null); this.bind(7, gl.TEXTURE_2D, null);
  }
}
const Z4 = new Float32Array(4), ID = M.id();
