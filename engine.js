// The renderer: WebGL2, moonlight with shadows, real lamps with fog glow, wet ground that mirrors the street, instanced bodies, particles and a glow pass.
const SUN = (() => { const v = [-.52, .62, -.58], l = hypot(...v); return v.map(a => a / l); })();
const NLT = 8;
const GLSL_LIGHT = `
uniform highp sampler2DShadow uShadow; uniform sampler2D uSky; uniform sampler2D uLM; uniform sampler2D uRef;
uniform mat4 uSM; uniform vec3 uEye; uniform vec3 uSun; uniform vec4 uLMR; uniform vec4 uLp[8]; uniform vec4 uLc[8]; uniform vec4 uMood; uniform float uTime; uniform vec4 uRf;
#ifndef REFL
uniform highp sampler2DShadow uShL; uniform mat4 uSL; uniform vec2 uLi;
float lshade(vec3 p, vec3 n){ float far=length(p-uLp[int(uLi.x)].xyz); vec4 s=uSL*vec4(p+n*(.045+.014*far),1.); if(s.w<.1) return 1.; vec3 q=s.xyz/s.w*.5+.5; vec2 f=smoothstep(.5,.44,abs(q.xy-.5)); if(f.x*f.y<=0.) return 1.; q.z-=.0009; vec2 e=1.3/vec2(textureSize(uShL,0)); float a=0.; for(int k=0;k<5;k++){ vec2 o=k==0?vec2(0.):k==1?vec2(1.,.4):k==2?vec2(-.4,1.):k==3?vec2(-1.,-.4):vec2(.4,-1.); a+=texture(uShL,vec3(q.xy+o*e,q.z)); } return mix(1.,a*.2,f.x*f.y); }
#endif
vec3 skyc(vec3 d, float l){ return textureLod(uSky, vec2(atan(d.x,-d.z)/6.2831853+.5, .5-asin(clamp(d.y,-1.,1.))/3.1415927), l).rgb; }
float shade(vec3 p, vec3 n){ vec4 s=uSM*vec4(p+n*(.07+.05*(1.-abs(dot(n,uSun)))),1.); vec3 q=s.xyz*.5+.5; if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.) return 1.; q.z-=.0012; vec2 e=1.1/vec2(textureSize(uShadow,0));
 float a=texture(uShadow,vec3(q.xy+vec2(-.7,-.3)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(.3,-.7)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(.7,.3)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(-.3,.7)*e,q.z)); vec2 f=smoothstep(.5,.42,abs(q.xy-.5)); return mix(1.,a*.25,f.x*f.y); }
// alb colour, rough 0..1, met 0..1, wet = mirror strength
vec3 light(vec3 p, vec3 n, vec3 alb, float rough, float met, float wet, vec3 em, vec2 scr){
 vec3 V=normalize(uEye-p); vec4 lm=texture(uLM,(p.xz+n.xz*.6-uLMR.xy)*uLMR.zw); float open=lm.a; float sh=shade(p,n); float nl=max(dot(n,uSun),0.); float nv=clamp(dot(n,V),0.,1.); float fl=uMood.z;
 vec3 moon=vec3(.32,.44,.62)*.80+vec3(1.6,2.,2.6)*fl; vec3 base=lm.rgb*3.3*smoothstep(13.,4.2,p.y);
 vec3 amb=mix(vec3(.052,.046,.042),vec3(.070,.078,.094),n.y*.5+.5)*(.55+.45*open)+vec3(.10,.13,.17)*fl*open;
#ifdef VIEW
 amb+=vec3(.165,.175,.185);
#endif
#ifdef SKIN
 amb+=vec3(.040,.046,.052); base*=1.20;
#endif
 vec3 dif=moon*nl*sh+amb+base*(.45+.55*max(0.,n.y*.4+.6)); vec3 spc=vec3(0.); float sp=mix(180.,6.,sqrt(rough)); float sn=(sp+8.)*.040; vec3 H=normalize(V+uSun); spc+=moon*nl*sh*min(pow(max(dot(n,H),0.),sp)*sn,.9);
 for(int i=0;i<NL;i++){ if(uLc[i].w<0.) continue; vec3 L=uLp[i].xyz-p; float d2=dot(L,L); float r=uLp[i].w; if(d2>r*r) continue; float d=sqrt(d2); L/=d; float w=1.-d2/(r*r); float at=w*w*1.18/(2.1+d2); at*=mix(1.,smoothstep(.02,.62,L.y),uLc[i].w); float k=max(dot(n,L),0.); vec3 c=uLc[i].rgb*at;
#ifndef REFL
 if(float(i)==uLi.x) c*=mix(1.,mix(.10,1.,lshade(p,n)),uLi.y);
#endif
 dif+=c*(k*.92+.08); vec3 h=normalize(V+L); spc+=c*k*pow(max(dot(n,h),0.),sp)*sn; }
 float fr=pow(1.-nv,5.); vec3 F0=mix(vec3(.04),alb,met); vec3 F=F0+(1.-F0)*fr*(1.-rough*.75); vec3 rd=reflect(-V,n); 
#ifdef SKIN
 F*=1.-rough*.85; sn*=1.-rough*.8;
#endif
 vec3 env=skyc(rd,mix(1.,6.,rough))*(.25+.75*open)*(1.+fl*3.)+base*.5*(1.-rough*.5);
#ifdef VIEW
 { float a1=smoothstep(.10+rough*.25,.0,abs(rd.y-.62-.10*sin(atan(rd.x,rd.z)*2.))), a2=smoothstep(.16+rough*.3,.0,abs(rd.y-.12))*smoothstep(-.2,.7,sin(atan(rd.x,rd.z)*3.+1.)); env+=(vec3(.55,.68,.86)*a1*1.1+vec3(.62,.50,.36)*a2*.5)*(1.-rough*.65)+vec3(.045,.05,.058); }
#endif
#ifndef REFL
 if(wet>.01){ if(uRf.x>0.&&abs(p.y-uRf.y)<.06){ vec2 q=scr*uRf.zw+n.xz*vec2(.10,.16)*(1.-.55*wet); vec4 m=texture(uRef,clamp(q,.002,.998)); vec3 mc=m.rgb/max(m.a,.02); mc*=mc*4.; env=mix(env,mc,m.a); } F=mix(F,vec3(.045)+vec3(.955)*pow(1.-nv,3.6),wet); }
#endif
 vec3 r=alb*(1.-met*.72)*dif*(1.-wet*.35)+env*F*(.55+.45*wet)+spc*mix(vec3(.06+.25*(1.-rough)),alb*1.6+.1,met)*(1.+wet);
 r+=alb*pow(1.-nv,3.)*(base*.8+moon*.30*sh);
#ifdef SKIN
 r+=pow(1.-nv,2.4)*(moon*.045*(.4+.6*open)+base*.12)*(.35+.65*max(0.,n.y*.5+.5));
#endif
 return r+em; }
// light hanging in the wet air around each lamp, worked out along the line of sight
vec3 glow(vec3 d, float l){ vec3 g=vec3(0.); if(uMood.w<=0.) return g; for(int i=0;i<6;i++){ if(uLc[i].w<0.) continue; vec3 q=uLp[i].xyz-uEye; float b=dot(q,d),h=sqrt(max(dot(q,q)-b*b,.30)); g+=uLc[i].rgb*(atan((l-b)/h)+atan(b/h))/h*exp(-h*.20)*mix(.22,1.,uLc[i].w)*mix(1.,.66,smoothstep(-.25,.25,d.y)); } g*=.0036*uMood.w; return g/(1.+max(g.r,max(g.g,g.b))*2.2); }
vec3 fog(vec3 c, vec3 p){ vec3 d=p-uEye; float l=length(d); d/=l; float f=1.-exp(-pow(l*uMood.x,1.35)); f*=1.-.6*smoothstep(1.,18.,p.y); vec3 fc=vec3(.030,.031,.034)*(1.+uMood.z*5.); return mix(c,fc,f)+glow(d,l); }
vec3 tone(vec3 x){ x=max(vec3(0.),x*uMood.y); x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return pow(clamp(x,0.,1.),vec3(1./2.2)); }`;
const VS = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aE; layout(location=4) in vec3 aS;
uniform mat4 uVP; uniform mat4 uM; uniform highp sampler2D uB; uniform int uRow; uniform vec4 uTint; uniform vec4 uBig;
out vec3 vW,vO,vN,vC,vQ; out vec2 vUV; out float vG,vA; flat out int vM; flat out vec4 vT;
#ifdef SKIN
mat4 bn(int b,int r){ vec4 a=texelFetch(uB,ivec2(b*3,r),0),c=texelFetch(uB,ivec2(b*3+1,r),0),d=texelFetch(uB,ivec2(b*3+2,r),0); return transpose(mat4(a,c,d,vec4(0,0,0,1))); }
#endif
void main(){ mat4 m=uM; vT=uTint;
#ifdef SKIN
 int r=uRow+gl_InstanceID; float bw=aS.z/255.; m=bn(int(aS.x+.5),r)*bw+bn(int(aS.y+.5),r)*(1.-bw); vT=texelFetch(uB,ivec2(36,r),0);
#endif
 vec4 w=m*vec4(aP,1.); vW=w.xyz; vO=aP; vN=mat3(m)*aN; vQ=aN; vC=pow(aC,vec3(2.2)); vM=int(aE.x+.5); vG=aE.y/255.; vA=aE.z/255.; vUV=aS.xy/255.;
 gl_Position=uVP*w; }`;
const FS = `
in vec3 vW,vO,vN,vC,vQ; in vec2 vUV; in float vG,vA; flat in int vM; flat in vec4 vT; out vec4 o;
uniform mediump sampler2DArray uTex; uniform sampler2D uSign; uniform float uScale;
const float SC[15]=float[15](1.2,.52,.5,.27,.23,.72,2.6,.30,.8,1.,3.,1.,3.,.33,4.); const int LY[15]=int[15](0,1,2,3,4,5,6,7,8,0,11,0,9,10,11); vec4 T(vec2 u,float l){ return texture(uTex,vec3(u,l)); }
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 drops(vec2 p, float s){ vec2 i=floor(p*s),f=fract(p*s)-.5; float h=hh(i),t=fract(uTime*1.3+h*7.); vec2 c=f-(vec2(hh(i+3.),hh(i+9.))-.5)*.5; float d=length(c),w=exp(-abs(d-t*.42)*34.)*(1.-t); return c/(d+.02)*w*.55; }
void main(){
#ifdef REFL
 if(vW.y<uRf.y+.015) discard;
#endif
 vec3 N=normalize(vN),n0=abs(normalize(cross(dFdx(vO),dFdy(vO)))); int mt=vM; vec3 alb=vC; float ro=.8,me=0.,wet=0.; vec3 em=vec3(0.);
 vec2 uv=n0.y>n0.x&&n0.y>n0.z?vO.xz*vec2(1.,-1.):n0.x>n0.z?vec2(-vO.z,vO.y):vO.xy; 
 if(mt==9){ alb=texture(uSign,vUV).rgb; alb*=alb; ro=.45; em=alb*vG*1.45; }
 else {
#ifdef SKIN
  vec3 tw=pow(abs(normalize(vQ)),vec3(4.)); tw/=tw.x+tw.y+tw.z; float ts=mt==12?4.6:mt==6?3.4:SC[mt], tl=float(LY[mt]); vec4 t=texture(uTex,vec3(vO.zy*ts,tl))*tw.x+texture(uTex,vec3(vO.xz*ts,tl))*tw.y+texture(uTex,vec3(vO.xy*ts,tl))*tw.z; vec4 t2=texture(uTex,vec3(vO.zy*1.7+.3,8.))*tw.x+texture(uTex,vec3(vO.xz*1.7+.3,8.))*tw.y+texture(uTex,vec3(vO.xy*1.7+.3,8.))*tw.z;
#else
  vec4 t; if(mt==6||mt==12){ vec3 tw=pow(abs(normalize(vQ)),vec3(4.)); tw/=tw.x+tw.y+tw.z; float ts=SC[mt]*uScale*(mt==6?1.6:1.),tl=float(LY[mt]); t=T(vO.zy*ts,tl)*tw.x+T(vO.xz*ts,tl)*tw.y+T(vO.xy*ts,tl)*tw.z; } else t=T(uv*SC[mt]*uScale,mt==13&&N.y>.9?13.:float(LY[mt]));
#endif
 vec2 b=(t.xy-.5)*2.; float br=t.z*2.; bool gnd=N.y>.90&&(mt==1||mt==13||mt==5);
  if(mt==3||mt==4){ float rs=smoothstep(.25,1.,t.w*1.1); alb=mix(alb,mix(vec3(.050,.026,.017),vec3(.115,.052,.027),fract(br*3.)),rs*.80)*br; ro=mix(.42,.85,rs); me=.45*(1.-rs); }
  else if(mt==1){ alb*=br; ro=.55; } else if(mt==7){ alb*=br; ro=.5; } else if(mt==10||mt==14){ float w=t.w; alb*=mix(1.,br,mt==14?.35:.7); alb=mix(alb,alb*.75,w*.5); ro=(mt==14?.36:.30)+w*.10+(t.z-.4)*.18; me=mt==14?.72:.88; b*=mt==14?.10:.22;
#ifndef SKIN
   vec4 k1=texture(uTex,vec3(uv*7.,10.)),k2=texture(uTex,vec3(uv*vec2(2.2,17.),11.)); float ed=clamp((1.-vA)*2.,0.,1.); float wr=smoothstep(.44,.80,ed*.50+k1.z*.80-.18)*ed*.85; float sc=smoothstep(.80,.98,k2.z)*.55; vec3 bare=mix(vec3(.36,.35,.34),vC*2.4+.05,mt==14?0.:.6); alb=mix(alb,bare,clamp(wr+sc*.35,0.,1.)); ro=mix(ro,.26,wr); me=mix(me,.95,wr); ro=clamp(ro+(k1.z-.4)*.22,.12,.9);
#endif
  } else if(mt==11){ alb*=mix(1.,br,.25); ro=.28; b*=.08; }
  else if(mt==6){ alb*=mix(1.,br,.85); ro=.97; b*=1.5; alb*=mix(.35,1.,smoothstep(.30,.95,vA));
#ifdef SKIN
   float cl=dot(alb,vec3(.3,.59,.11)); alb=mix(vec3(cl)*vec3(1.02,1.,.95),alb,.46)*.80; float st=smoothstep(.50,.60,t2.w*.70+t.z*.30), dirt=smoothstep(1.0,.0,vO.y); alb*=mix(.62,1.12,t2.z); alb=mix(alb,vec3(.060,.0045,.004)*(.6+t.z),st*.88); ro=mix(ro,.42,st*.6); alb=mix(alb,vec3(.020,.016,.012),dirt*.55); float hv=t2.w*.72+t.w*.22, hole=smoothstep(.560,.575,hv); float rim=smoothstep(.540,.560,hv)-hole; alb=mix(alb,alb*1.7+.02,rim); alb=mix(alb,vec3(.10,.045,.035)*t.z,hole); ro=mix(ro,.5,hole); b=mix(b,b*.4,hole);
#else
   float wv=sin(vO.z*2600.+vO.x*900.)*sin(vO.y*2600.+vO.x*900.); alb*=1.+wv*.10*smoothstep(.5,.2,length(uEye-vW)); alb=mix(alb,alb*.45,t.w*.5);
#endif
  } else if(mt==12){ alb*=mix(1.,br,.95); alb*=mix(.30,1.,smoothstep(.30,.95,vA));
#ifdef SKIN
   { float cl=dot(alb,vec3(.3,.59,.11)); alb=mix(vec3(cl)*vec3(.96,1.,.90),alb,.62)*.86; } float raw=smoothstep(.40,.60,t.w*.55+smoothstep(.48,.70,t2.w)*.50); vec3 meat=mix(vec3(.105,.012,.010),vec3(.030,.004,.004),t.z); alb=mix(alb,meat,raw*.92); alb=mix(alb,alb*vec3(.55,.62,.70),smoothstep(.45,.75,t2.z)*.45); ro=mix(.62,.24,raw); b*=mix(1.2,1.7,raw); alb+=vec3(.05,.012,.008)*pow(1.-clamp(dot(normalize(vN),normalize(uEye-vW)),0.,1.),2.)*(1.-raw)*.35;
#else
   alb=mix(alb,vec3(.085,.008,.008),t.w*.85); ro=mix(.55,.22,t.w);
#endif
  } else { alb*=br; ro=mt==2?.42:.75;
#ifdef VIEW
   { float ed=clamp((1.-vA)*2.,0.,1.); vec4 k1=texture(uTex,vec3(uv*7.,10.)); if(mt==2){ vec4 g3=texture(uTex,vec3(uv*vec2(3.1,3.1)+.4,2.)); alb*=mix(.55,1.45,g3.z); ro=.30+g3.z*.18; b*=.30; alb=mix(alb,alb*2.4+.02,ed*smoothstep(.3,.6,k1.z)*.6); } else { ro=.58+(k1.z-.4)*.3; b=(k1.xy-.5)*.35; alb=mix(alb,alb*1.9+.012,ed*smoothstep(.3,.55,k1.z)*.7); } }
#endif
  }
  if(mt==2||mt==3||mt==4||mt==5||mt==13||mt==1){
#ifdef VIEW
 if(mt==2) uv*=0.;
#else
 vec4 g=T(uv*.11,8.); alb*=gnd?mix(.60,1.18,smoothstep(.25,.72,g.w)):mix(.84,1.08,smoothstep(.20,.80,g.w)); 
   if(gnd){ vec4 g2=texture(uTex,vec3(vW.xz*.043,8.)); float pd=smoothstep(.54,.62,g2.w+(t.w-.3)*.05); float op=texture(uLM,(vW.xz-uLMR.xy)*uLMR.zw).a; wet=mix(.10,.88,pd)*mix(.05,1.,smoothstep(.2,.5,op)); if(mt==1) wet*=1.-t.w*.55*(1.-pd); alb*=mix(1.,.42,wet); ro=mix(ro,.12,wet); b*=mix(.75,.05,pd);
   } else { ro=mix(ro,.80,.6); vec4 m1=T(uv*.137+.37,8.),m2=T(uv*.47+.11,8.),dr=T(uv*vec2(.31,.11)+.2,8.);
    if(mt==13){ float lm=dot(alb,vec3(.3,.59,.11)); alb=mix(vec3(lm),alb,.78)*mix(.92,1.08,m2.w); b*=.42; float fk=m1.w*.60+m2.w*.34+(t.z-.35)*.30; float e1=smoothstep(.640,.668,fk),r1=smoothstep(.612,.640,fk)-e1,e2=smoothstep(.690,.712,fk),r2=smoothstep(.668,.690,fk)-e2;
     vec3 cem=vec3(.165,.158,.148)*(.45+t.z*1.25); vec4 bk=T(uv*.72,5.); vec3 bc=mix(vec3(.150,.066,.042),vec3(.125,.112,.100),smoothstep(.35,.7,bk.w))*bk.z*1.9; alb=mix(alb,alb*1.5+.02,r1*.7); alb=mix(alb,cem,e1); alb=mix(alb,cem*.45,r2*.8*e1); alb=mix(alb,bc,e2); b=mix(b,(bk.xy-.5)*1.7,e2); b+=(r1+r2)*(m2.xy-.5)*3.5; ro=mix(ro,.93,e1); }
    float run=smoothstep(.40,.80,dr.z*.8+m2.w*.2)*.26; alb*=mix(vec3(1.),vec3(.42,.39,.35),run); alb=mix(alb,alb*vec3(.34,.38,.30),smoothstep(.52,.86,m2.w*.45+m1.w*.55)*.28); }
#endif
 }
#ifndef VIEW
#ifndef REFL
  { float dd=length(uEye-vW); if(dd<10.&&mt!=9&&mt!=10&&mt!=14&&mt!=11){
#ifdef SKIN
   vec4 dt=mt==6?T(vO.xy*9.+vO.z*4.,6.):T(vO.xy*7.+vO.z*3.,12.); float k=smoothstep(7.,1.5,dd); alb*=mix(1.,.62+dt.z*.80,k*.8); b+=(dt.xy-.5)*k*.9;
#else
   vec4 dt=T(uv*(mt==2?3.7:2.9)+.13,mt==2?2.:mt==6?6.:12.); if(mt==2) b*=.45; float k=smoothstep(10.,2.,dd)*(gnd?1.:.45); alb*=mix(1.,.60+dt.z*1.02,k*.8); b+=(dt.xy-.5)*k*.6; 
#endif
  } }
#endif
#endif
  vec3 T=abs(N.y)>.95?vec3(1,0,0):normalize(cross(vec3(0,1,0),N)),B=cross(N,T); N=normalize(N+T*b.x*.8+B*b.y*.8); em=vC*vG*4.2*mix(.38,1.08,pow(max(dot(N,normalize(uEye-vW)),0.),1.3)); }
 alb=mix(alb,vT.rgb,max(vT.a,0.)); if(vT.a<0.){ float k=pow(abs(sin(vO.z*34.+vO.y*50.+texture(uTex,vec3(uv*2.,0.)).z*9.+uTime*1.4)),30.); alb=mix(alb*.8,vT.rgb*.22,.35); em+=vT.rgb*k*.85; ro=.25; me=.6; } vec3 c=light(vW,N,alb,clamp(ro,.05,1.),me,wet,em,gl_FragCoord.xy); 
#ifdef VIEW
 o=vec4(tone(c),1.);
#else
#ifdef REFL
 o=vec4(sqrt(clamp(fog(c,vW),0.,4.)*.25),1.);
#else
 o=vec4(tone(fog(c,vW)),1.);
#endif
#endif
}`;
const FSQ = `out vec2 uv; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); uv=p*.5+.5; gl_Position=vec4(p,DEPTH,1.); }`;
// a warm city night: stars, thin cloud lit from below, a small moon, and the glow of the town on the horizon
const SKYGEN = `in vec2 uv; out vec4 o; uniform vec3 uSun;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,v=0.; for(int i=0;i<7;i++){ v+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.1; a*=.5; } return v; }
void main(){ float az=(uv.x-.5)*6.2831853, el=(.5-uv.y)*3.1415927; vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)); float e=max(d.y,0.); float s=max(dot(d,uSun),0.);
 vec2 p=d.xz/(e+.20)*1.0; vec2 w=vec2(fb(p*.7+3.),fb(p*.7+11.)); float c1=fb(p*vec2(.8,1.7)+w*1.6); float cl=smoothstep(.46,.80,c1)*smoothstep(.02,.22,e); float south=.55+.45*d.z;
 vec3 c=mix(vec3(.046,.052,.070),vec3(.012,.017,.032),smoothstep(0.,.75,e)); c+=vec3(.20,.115,.060)*exp(-e*6.5)*(.35+.9*south); c+=vec3(.050,.034,.030)*exp(-e*2.6)*(.35+.5*south);
 vec2 g=vec2(uv.x*620.*max(cos(el),.12),uv.y*310.); vec2 gi=floor(g); float hs=h(gi); vec2 gf=fract(g)-.5-(vec2(h(gi+3.),h(gi+7.))-.5)*.6; float st=step(.972,hs)*smoothstep(.20,.02,length(gf))*(.25+.75*h(gi+1.7)); c+=vec3(.85,.90,1.)*st*smoothstep(.10,.45,e)*(1.-cl);
 vec3 cc=mix(vec3(.050,.053,.066),vec3(.155,.100,.070),exp(-e*3.2)*(.4+.6*south)); c=mix(c,cc,cl*.72); c+=vec3(.30,.36,.46)*pow(s,26.)*.26*(1.-cl*.4)+vec3(.45,.50,.58)*pow(s,180.)*.35; float mo=smoothstep(.99895,.99915,s); vec3 mc=vec3(.95,.93,.84)*(.80+.25*fb(d.xy*46.)); c=mix(c,mc,mo*(1.-cl*.35));
 if(d.y<0.) c=vec3(.052,.030,.028); o=vec4(clamp(c,0.,1.),cl); }`;
const PVS = `layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aD; uniform mat4 uVP; uniform vec3 uEye,uR,uU; uniform vec4 uLMR; uniform highp sampler2D uLM; out vec2 q; out vec4 c; flat out int k; out vec3 w;
void main(){ q=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.); k=int(aD.w+.5); c=aB; vec3 p=aA.xyz; float s=aA.w; if(k==2||k>=5){ vec4 lm=textureLod(uLM,(p.xz-uLMR.xy)*uLMR.zw,0.); c.rgb*=lm.rgb*3.2+(k==2?vec3(.10,.12,.15):vec3(.30,.32,.35)); }
 if(k==1){ vec3 d=aD.xyz; vec3 sd=normalize(cross(d,uEye-p)+vec3(1e-5)); p+=d*q.x*.5+sd*q.y*s; } else if(k==4||k==7||k==9){ float a=aD.x,ca=cos(a),sa=sin(a); vec2 r=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca)*s; p+=vec3(r.x,.02+aD.y,r.y); } else { float a=aD.x,ca=cos(a),sa=sin(a); vec2 r=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca)*s; if(k==10) r.y+=s*.0; p+=uR*r.x+uU*r.y; }
 w=p; gl_Position=uVP*vec4(p,1.); }`;
const PFS = `in vec2 q; in vec4 c; flat in int k; in vec3 w; out vec4 o; uniform float uTime; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(q),a=0.; vec3 l=c.rgb; float add=0.; 
 if(k==0){ a=pow(max(0.,1.-r),2.); add=1.; } else if(k==1){ a=(1.-q.y*q.y)*(1.-abs(q.x)*.6); add=1.; } else if(k==2){ float z=n(q*2.2+c.a*3.+w.xz*.3)*.6+n(q*5.+7.)*.4; a=smoothstep(1.,.15,r+z*.55)*.85; l*=.8+z*.45; } else if(k==3){ float t=atan(q.y,q.x); float sp=.38+.62*pow(abs(cos(t*2.5+c.a*20.)),9.)*(.6+.4*n(vec2(t*3.,c.a*9.))); a=smoothstep(sp,sp*.05,r); l=mix(l,vec3(1.,.95,.8),smoothstep(.40,0.,r))*1.3; add=1.; } else if(k==4){ a=smoothstep(.98,.85,r)*smoothstep(.55,.9,r); add=1.; }
 else if(k==6){ float z=n(q*3.+w.xz*2.); a=smoothstep(.95,.7,r+z*.45); } else if(k==7){ float z=n(q*2.6+c.a*40.)*.62+n(q*7.+c.a*9.)*.38; a=smoothstep(.62,.48,r*.75+z*.42)*.92; l*=.6+z*.6; } else if(k==9){ a=pow(max(0.,1.-r),1.4); l=vec3(0.); }
 else if(k==10){ vec2 u=q*vec2(1.,.5)+vec2(0.,.5); float t=uTime*2.6+c.a*31.; float z=n(vec2(u.x*3.+t*.2,u.y*3.-t))*.6+n(vec2(u.x*6.,u.y*6.-t*1.7))*.4; float f=smoothstep(.0,.55,z*(1.05-u.y)*1.5-abs(u.x)*(.55+u.y*1.1)-.12); a=f; l=mix(vec3(1.,.16,.02),vec3(1.,.78,.32),f*f)*1.15; add=1.; o=vec4(l*a*.95,0.); if(a<.01) discard; return; }
 else { a=step(abs(q.x)+abs(q.y),1.); l*=q.y>q.x?1.2:.75; }
 a*=c.a; if(a<.004) discard; o=vec4(l*a,a*(1.-add)); }`;
class Renderer {
  constructor(gl, q = {}) {
    this.gl = gl; this.out = null; this.scale = 1; this.lp = new Float32Array(32); this.lc = new Float32Array(32); this.lights = []; this.q = { shadow: 2048, msaa: 4, bloom: true, mirror: true, glow: 1, ...q };
    this.list = []; this.view = []; this.skins = new Map(); this.NB = 96; this.bones = new Float32Array(37 * 4 * this.NB); this.nb = 0; this.VP = M.id(); this.P = M.id(); this.V = M.id(); this.SV = M.id(); this.SM = M.id(); this.VVP = M.id(); this.time = 0;
    this.maxP = 2600; this.pd = new Float32Array(this.maxP * 12); this.np = 0; this.post = { hurt: 0, warp: 0, grey: 0, flash: [1, 1, 1, 0] }; this.stats = { tris: 0, calls: 0 };
    const H = '#version 300 es\nprecision highp float;precision highp int;\n';
    this.pr = {
      solid: this.prog(H + VS, H + '#define NL 8\n' + GLSL_LIGHT + FS), skin: this.prog(H + '#define SKIN\n' + VS, H + '#define NL 8\n#define SKIN\n' + GLSL_LIGHT + FS), view: this.prog(H + VS, H + '#define NL 6\n#define VIEW\n' + GLSL_LIGHT + FS),
      rsolid: this.prog(H + VS, H + '#define NL 4\n#define REFL\n' + GLSL_LIGHT + FS), rskin: this.prog(H + '#define SKIN\n' + VS, H + '#define NL 4\n#define REFL\n' + GLSL_LIGHT + FS),
      dsolid: this.prog(H + VS, H + 'void main(){}'), dskin: this.prog(H + '#define SKIN\n' + VS, H + 'void main(){}'), xskin: this.prog(H + '#define SKIN\n' + VS, H + 'uniform vec4 uCol; out vec4 o; void main(){ o=uCol; }'),
      sky: this.prog(H + FSQ.replace('DEPTH', '1.'), H + '#define NL 1\n' + GLSL_LIGHT + `in vec2 uv; out vec4 o; uniform vec3 uR,uU,uF; uniform vec2 uT; void main(){ vec2 p=uv*2.-1.; vec3 d=normalize(uF+uR*p.x*uT.x+uU*p.y*uT.y); vec4 s=textureLod(uSky,vec2(atan(d.x,-d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.1415927),0.); vec3 c=pow(s.rgb,vec3(1.6))*2.0+vec3(.50,.62,.85)*uMood.z*(.10+s.a*.9)*smoothstep(-.05,.3,d.y+.1); c+=glow(d,60.); o=vec4(tone(c),1.); }`),
      gen: this.prog(H + FSQ.replace('DEPTH', '0.'), H + SKYGEN), part: this.prog(H + PVS, H + PFS),
      down: this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; void main(){ vec3 c=texture(uA,uv+uPx*vec2(-1,-1)).rgb+texture(uA,uv+uPx*vec2(1,-1)).rgb+texture(uA,uv+uPx*vec2(-1,1)).rgb+texture(uA,uv+uPx).rgb; c*=.25; float l=max(c.r,max(c.g,c.b)); float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); o=vec4(c*smoothstep(.62,1.,l+s*.22),1.); }`),
      blur: this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; void main(){ vec3 c=texture(uA,uv).rgb*.227; c+=(texture(uA,uv+uPx*1.385).rgb+texture(uA,uv-uPx*1.385).rgb)*.316; c+=(texture(uA,uv+uPx*3.231).rgb+texture(uA,uv-uPx*3.231).rgb)*.0703; o=vec4(c,1.); }`),
      comp: this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uA,uG,uO; uniform vec4 uFx,uFl; uniform float uTime,uAO; uniform vec2 uPx; void main(){ vec2 d=uv-.5; float r2=dot(d,d); vec2 u=uv+d*r2*uFx.y*.35+vec2(sin(uv.y*18.+uTime*3.),cos(uv.x*16.+uTime*2.6))*.006*uFx.y; vec3 c; float ca=.0016+uFx.x*.006+uFx.y*.004; c.r=texture(uA,u+d*ca).r; c.g=texture(uA,u).g; c.b=texture(uA,u-d*ca).b; { vec3 n4=texture(uA,u+vec2(uPx.x,0.)).rgb+texture(uA,u-vec2(uPx.x,0.)).rgb+texture(uA,u+vec2(0.,uPx.y)).rgb+texture(uA,u-vec2(0.,uPx.y)).rgb; vec3 sh=c-n4*.25; c=max(c+clamp(sh*.45,-.045,.045),0.); } if(uAO>.5){ float a=texture(uO,u).r; c*=mix(vec3(.16,.145,.18),vec3(1.),a); } c*=1.22; vec3 g=texture(uG,u).rgb; c=1.-(1.-c)*(1.-g*.52); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,.80); c=mix(c,c*c*(3.-2.*c),.42); c+=(vec3(-.002,.004,.008)*(1.-l)-vec3(.0,.003,.012)*l); c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),uFx.z); float v=smoothstep(1.02,.22,length(d*vec2(1.05,1.))); c*=mix(.42,1.,v); c=mix(c,vec3(.36,.008,.010)*(.35+l),uFx.x*smoothstep(.14,.60,length(d))*.96); c=mix(c,uFl.rgb,uFl.a); vec3 h3=fract(vec3(gl_FragCoord.xyx+fract(uTime)*61.)*.1031); h3+=dot(h3,h3.yzx+33.33); float gr=fract((h3.x+h3.y)*h3.z); o=vec4(c+(gr-.5)*.030*(1.-l*.6),1.); }`),
    };
    this.pr.ao = this.prog(H + FSQ.replace('DEPTH', '0.'), H + `out vec4 o; uniform highp sampler2D uD; uniform vec4 uK;
// Every depth is read by whole pixel number and placed at that pixel's own middle. Read by fraction, this half-size pass lands exactly between two pixels, each graphics chip rounds that its own way, and whole rows come out dark: lines right across the picture.
float lz(float d){ return uK.x/(uK.y-(d-.06)/.94); } vec3 PD(ivec2 i,vec2 s,float d){ float z=lz(d); return vec3(((vec2(i)+.5)*s*2.-1.)*uK.zw*z,z); } vec3 P(ivec2 i,vec2 s){ return PD(i,s,texelFetch(uD,i,0).r); }
void main(){ ivec2 S=textureSize(uD,0),M=S-1,I=min(ivec2(gl_FragCoord.xy)*2,M); vec2 s1=1./vec2(S); float d0=texelFetch(uD,I,0).r; if(d0<.0605||d0>.99995){ o=vec4(1.); return; } vec3 p=PD(I,s1,d0);
 vec3 a=P(min(I+ivec2(2,0),M),s1)-p,b=p-P(max(I-ivec2(2,0),ivec2(0)),s1),c=P(min(I+ivec2(0,2),M),s1)-p,d=p-P(max(I-ivec2(0,2),ivec2(0)),s1); vec3 dx=I.x<2||(I.x+2<=M.x&&abs(a.z)<abs(b.z))?a:b,dy=I.y<2||(I.y+2<=M.y&&abs(c.z)<abs(d.z))?c:d; vec3 n=cross(dy,dx); float nl=length(n); if(!(nl>1e-12)){ o=vec4(1.); return; } n/=nl; if(dot(n,p)>0.) n=-n;
 vec2 uv=(vec2(I)+.5)*s1; float R=.55, s=0., an=mod(mod(floor(gl_FragCoord.x),4.)*5.+mod(floor(gl_FragCoord.y),4.)*7.+floor(mod(gl_FragCoord.y,4.)*.5),16.)/16.*6.283; float rs=clamp(R/(p.z*uK.w)*.5,.004,.16); for(int i=0;i<11;i++){ float r=(float(i)+.5)/11.; float t=an+float(i)*2.4; vec2 q=uv+vec2(cos(t)*uK.w/uK.z,sin(t))*rs*sqrt(r); if(q.x<0.||q.y<0.||q.x>=1.||q.y>=1.) continue; ivec2 J=min(ivec2(q*vec2(S)),M); float dq=texelFetch(uD,J,0).r; if(dq<.0605) continue; vec3 v=PD(J,s1,dq)-p; float l2=dot(v,v); s+=max(0.,dot(v,n)-.012*p.z*.25-.01)/(l2+.012)*smoothstep(R*R*2.2,0.,l2)*.62; }
 float k=clamp(1.-s*.28,.12,1.); o=vec4(mix(k,1.,smoothstep(16.,34.,p.z)),k,k,1.); }`);
    this.pr.aob = this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uA; void main(){ ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(uA,0)-1; float s=0.; for(int y=-2;y<2;y++) for(int x=-2;x<2;x++) s+=texelFetch(uA,clamp(p+ivec2(x,y),ivec2(0),m),0).r; o=vec4(vec3(s/16.),1.); }`);
    this.evao = gl.createVertexArray(); this.bt = this.tex(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 37, this.NB, 0, gl.RGBA, gl.FLOAT, null);
    this.sh = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, this.q.shadow, this.q.shadow, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.shf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sh, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    this.sl = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1024, 1024, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.slf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.slf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sl, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); this.SL = M.id(); this.li = [-1, 0];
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
    gl.useProgram(p); const S = { uShadow: 0, uSky: 1, uLM: 2, uTex: 3, uSign: 4, uB: 5, uA: 6, uG: 7, uRef: 8, uShL: 9, uD: 10, uO: 11 }; for (const n in S) if (u[n]) gl.uniform1i(u[n], S[n]); return { p, u };
  }
  use(n) { const p = this.pr[n]; this.gl.useProgram(p.p); return p; }
  full() { const gl = this.gl; gl.bindVertexArray(this.evao); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  setTextures(t) { const gl = this.gl; this.ta = this.tex(gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(t.size) + 1 | 0, gl.RGBA8, t.size, t.size, t.layers);
    const HH = '#version 300 es\nprecision highp float;precision highp int;\n', fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, t.size, t.size); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); for (let l = 0; l < t.layers; l++) { const P = this.prog(HH + FSQ.replace('DEPTH', '0.'), HH + '#define LAYER ' + l + '\n' + TEXGEN); gl.uniform1f(P.u.uE, 1 / t.size); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.ta, 0, l); this.full(); gl.deleteProgram(P.p); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.ta); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
  setLightMap(w, h, data, rect) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.lm); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); this.lmr = rect; }
  setSigns(cv) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.sign); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); }
  mesh(m) {
    const gl = this.gl, k = m.pack(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, k.v, gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, k.i, gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 28, 12); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 28, 16); gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, false, 28, 20); gl.vertexAttribPointer(4, 3, gl.UNSIGNED_BYTE, false, 28, 24); for (let a = 0; a < 5; a++) gl.enableVertexAttribArray(a); gl.bindVertexArray(null);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.p[i]); hi[i % 3] = Math.max(hi[i % 3], m.p[i]); }
    return { vao, vb, ib, n: k.n, t: k.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, lo, hi, fine: m.fine || 0, cx: (lo[0] + hi[0]) / 2, cz: (lo[2] + hi[2]) / 2 };
  }
  free(m) { const gl = this.gl; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); }
  resize(w, h) {
    if (w === this.w && h === this.h) return; const gl = this.gl; this.w = w; this.h = h; for (const k of ['rc', 'rd', 'rz']) if (this[k]) gl.deleteRenderbuffer(this[k]); for (const k of ['ct', 'b0', 'b1', 'rt']) if (this[k]) gl.deleteTexture(this[k]);
    this.mf ||= gl.createFramebuffer(); this.cf ||= gl.createFramebuffer(); this.f0 ||= gl.createFramebuffer(); this.f1 ||= gl.createFramebuffer(); const s = this.ms ||= Math.min(this.q.msaa, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mf); this.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc);
    this.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd); if (!this.okF && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Screen buffer not supported');
    const T = (f, a, b) => { const t = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, a, b, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return t; };
    { if (this.dt) gl.deleteTexture(this.dt); this.dt = this.tex(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); this.df ||= gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.df); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.dt, 0); if (!this.okF && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) this.noAO = 1; this.okF = 1; if (this.ot) gl.deleteTexture(this.ot); this.ow = w >> 1; this.oh = h >> 1; this.of ||= gl.createFramebuffer(); this.ot = T(this.of, this.ow, this.oh); if (this.o2) gl.deleteTexture(this.o2); this.o2f ||= gl.createFramebuffer(); this.o2 = T(this.o2f, this.ow, this.oh); } this.bw = Math.max(1, w >> 2); this.bh = Math.max(1, h >> 2); this.ct = T(this.cf, w, h); this.b0 = T(this.f0, this.bw, this.bh); this.b1 = T(this.f1, this.bw, this.bh); this.rw = Math.max(1, w * .42 | 0); this.rh = Math.max(1, h * .42 | 0); this.rf ||= gl.createFramebuffer(); this.rt = T(this.rf, this.rw, this.rh); this.rz = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rz); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, this.rw, this.rh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rz);
  }
  begin() { this.list.length = 0; this.view.length = 0; this.skins.clear(); this.nb = 0; this.np = 0; this.lights.length = 0; }
  draw(mesh, m, o) { this.list.push({ mesh, m: m.slice(), o }); }
  drawView(mesh, m, o) { this.view.push({ mesh, m: m.slice(), o }); }
  // mats: 12 bone matrices, tint: rgba mix
  skin(mesh, mats, tint) { let l = this.skins.get(mesh); if (!l) this.skins.set(mesh, l = []); l.push(mats, tint); }
  light(x, y, z, r, cr, cg, cb) { this.lights.push([x, y, z, r, cr * 5, cg * 5, cb * 5, 0]); }
  part(x, y, z, s, r, g, b, a, dx, dy, dz, k) { if (this.np >= this.maxP) return; this.pd.set([x, y, z, s, r, g, b, a, dx, dy, dz, k], this.np++ * 12); }
  static(chunks) { this.chunks = chunks; }
  vis(c, vp) { // box against frustum
    for (let s = 0; s < 5; s++) { const ax = s >> 1, sg = s & 1 ? -1 : 1; const a = vp[3] + sg * vp[ax], b = vp[7] + sg * vp[4 + ax], d = vp[11] + sg * vp[8 + ax], e = vp[15] + sg * vp[12 + ax]; if (a * (a > 0 ? c.hi[0] : c.lo[0]) + b * (b > 0 ? c.hi[1] : c.lo[1]) + d * (d > 0 ? c.hi[2] : c.lo[2]) + e < 0) return false; } return true;
  }
  el(m, inst) { const gl = this.gl; gl.bindVertexArray(m.vao); if (inst) gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.t, 0, inst); else gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); this.stats.tris += m.n / 3 * (inst || 1); this.stats.calls++; }
  bind(u, t, x) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(t, x); }
  common(p) { const gl = this.gl, u = p.u; gl.uniformMatrix4fv(u.uSM, false, this.SM); gl.uniform3fv(u.uEye, this.eye); gl.uniform3fv(u.uSun, SUN); gl.uniform4fv(u.uLMR, this.lmr); gl.uniform4fv(u.uLp, this.lp); gl.uniform4fv(u.uLc, this.lc); gl.uniform4fv(u.uMood, this.mood); gl.uniform1f(u.uTime, this.time % 600); gl.uniform4fv(u.uRf, this.rfu); if (u.uSL) { gl.uniformMatrix4fv(u.uSL, false, this.SL); gl.uniform2f(u.uLi, this.li[0], this.li[1]); } }
  // is this thing in the picture, and big enough at that distance to be worth drawing? (vp: the view it is drawn for, k: how small counts as nothing)
  cull(list, vp, ey, k, far) { return list.filter(d => { const q = d.mesh, m = d.m, r = (q.rad ??= hypot(q.hi[0] - q.lo[0], q.hi[1] - q.lo[1], q.hi[2] - q.lo[2]) / 2), s = r * Math.max(hypot(m[0], m[1], m[2]), hypot(m[4], m[5], m[6]), hypot(m[8], m[9], m[10])), a = (q.lo[0] + q.hi[0]) / 2, b = (q.lo[1] + q.hi[1]) / 2, c = (q.lo[2] + q.hi[2]) / 2, x = m[0] * a + m[4] * b + m[8] * c + m[12], y = m[1] * a + m[5] * b + m[9] * c + m[13], z = m[2] * a + m[6] * b + m[10] * c + m[14]; if (ey) { const l = hypot(x - ey[0], y - ey[1], z - ey[2]); if (s < l * k || (far && l - s > far)) return false; } for (let i = 0; i < 4; i++) { const ax = i >> 1, g = i & 1 ? -1 : 1, A = vp[3] + g * vp[ax], B = vp[7] + g * vp[4 + ax], C = vp[11] + g * vp[8 + ax], E = vp[15] + g * vp[12 + ax]; if (A * x + B * y + C * z + E < -s * hypot(A, B, C)) return false; } return true; }); }
  objs(p, list) { const gl = this.gl; for (const d of list) { const o = d.o; gl.uniformMatrix4fv(p.u.uM, false, d.m); if (p.u.uTint) gl.uniform4fv(p.u.uTint, o && o.tint || Z4); if (p.u.uScale) gl.uniform1f(p.u.uScale, o && o.scale || 1); this.el(d.mesh); } }
  // cam: {eye, yaw, pitch, roll, fov, vfov}
  render(cam, W, H) {
    const gl = this.gl; this.stats.tris = this.stats.calls = 0; const w = Math.max(64, W * this.scale & ~1), h = Math.max(64, H * this.scale & ~1); this.resize(w, h); this.eye = cam.eye; const mir = this.q.mirror && !cam.nomir, gy = cam.gy || 0; this.mood = [cam.fog || .019, cam.exp || 2.0, this.flash || 0, this.q.glow];
    const asp = W / H; M.persp(this.P, cam.fov, asp, .08, 260); const m = M.trs(M.id(), ...cam.eye, cam.yaw, cam.pitch, cam.roll || 0); M.inv(this.V, m); M.mul(this.VP, this.P, this.V); const R = [m[0], m[1], m[2]], U = [m[4], m[5], m[6]], F = [-m[8], -m[9], -m[10]];
    { // nearest lamps, faded out before they drop off the list so nothing pops
      const L = [], n = NLT; for (const l of this.lights) L.push([hypot(l[0] - cam.eye[0], l[1] - cam.eye[1], l[2] - cam.eye[2]) - 6, l, 1]); L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, 4); const fx = cam.eye[0] + F[0] * 5, fz = cam.eye[2] + F[2] * 5, K = []; for (const q of World.lamps) { const d = hypot(q.x - fx, q.z - fz); K.push([d, q]); } K.sort((a, b) => a[0] - b[0]); const m = n - L.length, cut = Math.min(34, K[m] ? K[m][0] : 34); for (let i = 0; i < m && i < K.length; i++) { const q = K[i][1], f = smooth(cut, cut * .72, K[i][0]) * (q.blink ? (Math.sin(this.time * 2.2) > .2 ? 1 : .04) : 1) * (q.fl ? .82 + .18 * Math.sin(this.time * 13 + q.x) * Math.sin(this.time * 7.3 + q.z) : 1); L.push([0, [q.x, q.y, q.z, q.r, q.c[0] * f, q.c[1] * f, q.c[2] * f, q.cone]]); }
      for (let k = 0; k < n; k++) { const l = L[k] && L[k][1]; this.lp.set(l ? [l[0], l[1], l[2], l[3]] : [0, -99, 0, 1], k * 4); this.lc.set(l ? [l[4], l[5], l[6], l[7] || 0] : [0, 0, 0, -1], k * 4); }
    }
    // bone rows
    const rows = []; for (const [mesh, l] of this.skins) { const row = this.nb; for (let k = 0; k < l.length; k += 2) { if (this.nb >= this.NB) break; const o = this.nb++ * 148; for (let b = 0; b < 12; b++) { const a = l[k][b]; const q = o + b * 12; this.bones[q] = a[0]; this.bones[q + 1] = a[4]; this.bones[q + 2] = a[8]; this.bones[q + 3] = a[12]; this.bones[q + 4] = a[1]; this.bones[q + 5] = a[5]; this.bones[q + 6] = a[9]; this.bones[q + 7] = a[13]; this.bones[q + 8] = a[2]; this.bones[q + 9] = a[6]; this.bones[q + 10] = a[10]; this.bones[q + 11] = a[14]; } this.bones.set(l[k + 1] || Z4, o + 144); } rows.push([mesh, row, this.nb - row]); }
    this.bind(5, gl.TEXTURE_2D, this.bt); if (this.nb) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 37, this.nb, gl.RGBA, gl.FLOAT, this.bones.subarray(0, this.nb * 148));
    // sun shadows, following the player
    const sunNow = !this.smOk || !this.q.half || !((this.sf = (this.sf || 0) + 1) & 1); if (sunNow) this.smOk = 1; const S = 34, cx = cam.eye[0] + F[0] * S * .55, cz = cam.eye[2] + F[2] * S * .55, yaw = Math.atan2(SUN[0], SUN[2]), pit = -Math.asin(SUN[1]); const lm = M.trs(M.id(), 0, 0, 0, yaw, pit, 0), li = M.inv(M.id(), lm), c = M.pt(li, cx, 0, cz), px = 2 * S / this.q.shadow; c[0] = Math.round(c[0] / px) * px; c[1] = Math.round(c[1] / px) * px; const o = M.ortho(M.id(), c[0] - S, c[0] + S, c[1] - S, c[1] + S, -c[2] - 70, -c[2] + 70); if (sunNow) M.mul(this.SM, o, li);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND); let p; if (sunNow) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.shf); gl.viewport(0, 0, this.q.shadow, this.q.shadow); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); this.bind(0, gl.TEXTURE_2D, null);
    p = this.use('dsolid'); gl.uniformMatrix4fv(p.u.uVP, false, this.SM); gl.uniformMatrix4fv(p.u.uM, false, ID); for (const k of this.chunks || []) if (k.fine !== 1 && this.vis(k, this.SM)) this.el(k.low || k); this.objs(p, this.cull(this.list.filter(d => !(d.o && d.o.noshadow)), this.SM, cam.eye, .006, 40));
    p = this.use('dskin'); gl.uniformMatrix4fv(p.u.uVP, false, this.SM); for (const [mesh, row, n] of rows) { gl.uniform1i(p.u.uRow, row); this.el(mesh.lod || mesh, n); } gl.disable(gl.POLYGON_OFFSET_FILL); } this.stats.sun = this.stats.tris;
    // the lamp you are nearest to throws real shadows
    { let bi = -1, bv = 0, ci = -1, cv = 0; for (let k = 0; k < NLT; k++) { if (this.lc[k * 4 + 3] < .5) continue; const d = hypot(this.lp[k * 4] - cam.eye[0], this.lp[k * 4 + 2] - cam.eye[2]), v = 1 - d / 17; if (v > bv) { bv = v; bi = k; } if (this.lk && this.lk[0] === this.lp[k * 4] && this.lk[1] === this.lp[k * 4 + 2]) { ci = k; cv = v; } } const dl = Math.min(.05, Math.max(0, this.time - (this.lt || 0))); this.lt = this.time; if (ci < 0 || (bi !== ci && bv > cv + .07 && this.lf <= 0)) { ci = bi; this.lf = 0; this.lk = bi < 0 ? null : [this.lp[bi * 4], this.lp[bi * 4 + 2]]; cv = bv; } this.lf = clamp((this.lf || 0) + (bi !== ci && bv > cv + .07 ? -dl : dl) * 2.6, 0, 1); bi = ci; bv = cv; this.li = [bi, this.q.lampsh === false ? 0 : smooth(0, .22, bv) * smooth(0, 1, this.lf)];
      this.fn = (this.fn || 0) + 1; if (bi >= 0 && this.li[1] > 0 && !((this.q.lampsh === 2 || this.q.half) && (this.q.half ? sunNow : this.fn & 1) && this.lb === this.lp[bi * 4] && bi === this.lbi)) { this.lb = this.lp[bi * 4]; this.lbi = bi; const x = this.lp[bi * 4], y = this.lp[bi * 4 + 1] - .25, z = this.lp[bi * 4 + 2]; const V = M.inv(M.id(), M.trs(M.id(), x, y, z, 0, -Math.PI / 2, 0)); M.mul(this.SL, M.persp(M.id(), 2.35, 1, .30, 26), V); gl.bindFramebuffer(gl.FRAMEBUFFER, this.slf); gl.viewport(0, 0, 1024, 1024); this.bind(9, gl.TEXTURE_2D, null); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); p = this.use('dsolid'); gl.uniformMatrix4fv(p.u.uVP, false, this.SL); gl.uniformMatrix4fv(p.u.uM, false, ID); for (const k of this.chunks || []) if (k.fine !== 1 && k.lo[0] < x + 12 && k.hi[0] > x - 12 && k.lo[2] < z + 12 && k.hi[2] > z - 12 && this.vis(k, this.SL)) this.el(k.low || k); this.objs(p, this.list.filter(d => !(d.o && d.o.noshadow) && hypot(d.m[12] - x, d.m[14] - z) < 12)); p = this.use('dskin'); gl.uniformMatrix4fv(p.u.uVP, false, this.SL); for (const [mesh, row, n] of rows) { gl.uniform1i(p.u.uRow, row); this.el(mesh.lod || mesh, n); } gl.disable(gl.POLYGON_OFFSET_FILL); } this.bind(9, gl.TEXTURE_2D, this.sl); } this.stats.lamp = this.stats.tris;
    // the wet ground's mirror: the street drawn upside down at a third of the size
    this.rfu = [mir ? 1 : 0, gy, 1 / w, 1 / h]; if (mir) {
      const S2 = M.id(); S2[5] = -1; S2[13] = 2 * gy; const RV = M.mul(M.id(), this.VP, S2), ey = this.eye; gl.bindFramebuffer(gl.FRAMEBUFFER, this.rf); gl.viewport(0, 0, this.rw, this.rh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.frontFace(gl.CW); this.eye = [ey[0], 2 * gy - ey[1], ey[2]]; this.bind(8, gl.TEXTURE_2D, null); this.bind(0, gl.TEXTURE_2D, this.sh); this.bind(1, gl.TEXTURE_2D, this.sky); this.bind(2, gl.TEXTURE_2D, this.lm); this.bind(3, gl.TEXTURE_2D_ARRAY, this.ta); this.bind(4, gl.TEXTURE_2D, this.sign);
      p = this.use('rskin'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, RV); gl.uniform1f(p.u.uScale, 1); for (const [mesh, row, n] of rows) { gl.uniform1i(p.u.uRow, row); this.el(mesh.lod || mesh, n); }
      p = this.use('rsolid'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, RV); this.objs(p, this.cull(this.list, RV, ey, .012, 26)); gl.uniformMatrix4fv(p.u.uM, false, ID); gl.uniform4fv(p.u.uTint, Z4); gl.uniform1f(p.u.uScale, 1); for (const k of this.chunks || []) if (!k.fine && k.hi[1] > gy + .1 && hypot(k.cx - ey[0], k.cz - ey[2]) < 30 && this.vis(k, RV)) this.el(k.low || k); gl.frontFace(gl.CCW); this.eye = ey;
    }
    // the scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mf); gl.viewport(0, 0, w, h); gl.clearColor(.01, .015, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.bind(0, gl.TEXTURE_2D, this.sh); this.bind(1, gl.TEXTURE_2D, this.sky); this.bind(2, gl.TEXTURE_2D, this.lm); this.bind(3, gl.TEXTURE_2D_ARRAY, this.ta); this.bind(4, gl.TEXTURE_2D, this.sign); this.bind(8, gl.TEXTURE_2D, mir ? this.rt : null);
    if (this.view.length) { gl.depthRange(0, .06); p = this.use('view'); this.common(p); const vp = M.mul(this.VVP, M.persp(M.id(), cam.vfov || .95, asp, .02, 10), this.V); gl.uniformMatrix4fv(p.u.uVP, false, vp); this.objs(p, this.view); gl.depthRange(.06, 1); }
    p = this.use('solid'); this.common(p); this.stats.mir = this.stats.tris; gl.uniformMatrix4fv(p.u.uVP, false, this.VP); this.objs(p, this.cull(this.list, this.VP, cam.eye, .0032)); gl.uniformMatrix4fv(p.u.uM, false, ID); gl.uniform4fv(p.u.uTint, Z4); gl.uniform1f(p.u.uScale, 1); const near = this.near ||= []; near.length = 0; for (const k of this.chunks || []) if ((!k.fine ? hypot(Math.max(k.lo[0] - cam.eye[0], cam.eye[0] - k.hi[0], 0), Math.max(k.lo[2] - cam.eye[2], cam.eye[2] - k.hi[2], 0)) < 58 * (.6 + .4 * (this.q.far || 1)) : hypot(k.cx - cam.eye[0], k.cz - cam.eye[2]) < (k.fine === 1 ? 36 : 62) * (this.q.far || 1)) && this.vis(k, this.VP)) near.push(k); for (const k of near) k.sd = hypot(Math.max(k.lo[0] - cam.eye[0], cam.eye[0] - k.hi[0], 0), Math.max(k.lo[2] - cam.eye[2], cam.eye[2] - k.hi[2], 0)); near.sort((a, b) => a.sd - b.sd); for (const k of near) this.el(k.sd > 15 ? k.low || k : k); // nearest first, so what they hide costs nothing
    // a teammate behind a wall still shows, as a flat shape in their colour
    { const mates = rows.filter(r => r[0].mate); if (mates.length) { gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); p = this.use('xskin'); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); for (const [mesh, row, n] of mates) { gl.uniform4fv(p.u.uCol, mesh.mate); gl.uniform1i(p.u.uRow, row); this.el(mesh, n); } gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LESS); } }
    p = this.use('skin'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); gl.uniform1f(p.u.uScale, 1); for (const [mesh, row, n] of rows) { gl.uniform1i(p.u.uRow, row); this.el(mesh, n); }
    gl.depthFunc(gl.LEQUAL); gl.depthMask(false); p = this.use('sky'); this.common(p); const t = Math.tan(cam.fov / 2); gl.uniform3fv(p.u.uR, R); gl.uniform3fv(p.u.uU, U); gl.uniform3fv(p.u.uF, F); gl.uniform2f(p.u.uT, t * asp, t); this.full();
    if (this.np) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); p = this.use('part'); gl.uniform4fv(p.u.uLMR, this.lmr); gl.uniform1f(p.u.uTime, this.time % 600); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); gl.uniform3fv(p.u.uEye, cam.eye); gl.uniform3fv(p.u.uR, R); gl.uniform3fv(p.u.uU, U); gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pvb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pd.subarray(0, this.np * 12)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.np); gl.disable(gl.BLEND); }
    if (this.wet > .02 && this.rain) this.rain(cam, h);
    gl.depthRange(0, 1); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.mf); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.cf); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    const ao = this.q.ao !== false && !this.noAO; if (ao) { if (!this.aoOk) gl.getError(); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.df); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); if (!this.aoOk) { if (gl.getError()) this.noAO = 1; this.aoOk = 1; } if (!this.noAO) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.of); gl.viewport(0, 0, this.ow, this.oh); p = this.use('ao'); this.bind(10, gl.TEXTURE_2D, this.dt); const n = .08, f = 260, t2 = Math.tan(cam.fov / 2); gl.uniform4f(p.u.uK, n * f / (f - n), f / (f - n), t2 * asp, t2); this.full(); this.bind(10, gl.TEXTURE_2D, null); this.use('aob'); gl.bindFramebuffer(gl.FRAMEBUFFER, this.o2f); this.bind(6, gl.TEXTURE_2D, this.ot); this.full(); this.bind(6, gl.TEXTURE_2D, null); } }
    if (this.q.bloom) { gl.viewport(0, 0, this.bw, this.bh); const B = (n, f, tx, x, y) => { const p = this.use(n); gl.bindFramebuffer(gl.FRAMEBUFFER, f); this.bind(6, gl.TEXTURE_2D, tx); gl.uniform2f(p.u.uPx, x, y); this.full(); }; B('down', this.f0, this.ct, 1 / w, 1 / h); for (const k of [1, 2.4]) { B('blur', this.f1, this.b0, k / this.bw, 0); B('blur', this.f0, this.b1, 0, k / this.bh); } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.out); gl.viewport(0, 0, W, H); p = this.use('comp'); this.bind(6, gl.TEXTURE_2D, this.ct); this.bind(7, gl.TEXTURE_2D, this.b0); this.bind(11, gl.TEXTURE_2D, ao && !this.noAO ? this.o2 : null); gl.uniform1f(p.u.uAO, ao && !this.noAO ? 1 : 0); gl.uniform2f(p.u.uPx, 1 / w, 1 / h); gl.uniform4f(p.u.uFx, this.post.hurt, this.post.warp, this.post.grey, 0); gl.uniform4fv(p.u.uFl, this.post.flash); gl.uniform1f(p.u.uTime, this.time % 100); this.full();
    this.bind(6, gl.TEXTURE_2D, null); this.bind(7, gl.TEXTURE_2D, null); this.bind(11, gl.TEXTURE_2D, null);
  }
}
const Z4 = new Float32Array(4), ID = M.id();
