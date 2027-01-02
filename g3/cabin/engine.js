// The renderer: WebGL2, moonlight with shadows, real lamps with fog glow, wet ground that mirrors the street, instanced bodies, particles and a glow pass.
const SUN = (() => { const v = [-.52, .62, -.58], l = hypot(...v); return v.map(a => a / l); })();
const NLT = 8;
const GLSL_LIGHT = `
uniform highp sampler2DShadow uShadow; uniform sampler2D uSky; uniform sampler2D uLM; uniform sampler2D uRef;
uniform mat4 uSM; uniform vec3 uEye; uniform vec3 uSun; uniform vec4 uLMR; uniform vec4 uLp[8]; uniform vec4 uLc[8]; uniform vec4 uMood; uniform float uTime; uniform vec4 uRf;
uniform highp sampler2D uLD; uniform sampler2D uLA; uniform highp sampler2D uLI; uniform float uDim,uStr;
#ifndef REFL
uniform highp sampler2DShadow uShL; uniform mat4 uSL; uniform vec2 uLi;
float lshade(vec3 p, vec3 n, vec3 lp){ float far=length(p-lp); vec4 s=uSL*vec4(p+n*(.045+.014*far),1.); if(s.w<.1) return 1.; vec3 q=s.xyz/s.w*.5+.5; vec2 f=smoothstep(.5,.44,abs(q.xy-.5)); if(f.x*f.y<=0.) return 1.; q.z-=.0009; vec2 e=1.3/vec2(textureSize(uShL,0)); float a=0.; for(int k=0;k<5;k++){ vec2 o=k==0?vec2(0.):k==1?vec2(1.,.4):k==2?vec2(-.4,1.):k==3?vec2(-1.,-.4):vec2(.4,-1.); a+=textureLod(uShL,vec3(q.xy+o*e,q.z),0.); } return mix(1.,a*.2,f.x*f.y); }
#endif
vec3 skyc(vec3 d, float l){ return textureLod(uSky, vec2(atan(d.x,-d.z)/6.2831853+.5, .5-asin(clamp(d.y,-1.,1.))/3.1415927), l).rgb; }
float shade(vec3 p, vec3 n){ vec4 s=uSM*vec4(p+n*(.07+.05*(1.-abs(dot(n,uSun)))),1.); vec3 q=s.xyz*.5+.5; if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.) return 1.; q.z-=.0012; vec2 e=1.1/vec2(textureSize(uShadow,0));
 float a=texture(uShadow,vec3(q.xy+vec2(-.7,-.3)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(.3,-.7)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(.7,.3)*e,q.z))+texture(uShadow,vec3(q.xy+vec2(-.3,.7)*e,q.z)); vec2 f=smoothstep(.5,.42,abs(q.xy-.5)); return mix(1.,a*.25,f.x*f.y); }
// alb colour, rough 0..1, met 0..1, wet = mirror strength
vec3 light(vec3 p, vec3 n, vec3 alb, float rough, float met, float wet, vec3 em, vec2 scr){
 vec3 V=normalize(uEye-p); vec4 lm=texture(uLM,(p.xz+n.xz*.6-uLMR.xy)*uLMR.zw); float open=lm.a; float sh=shade(p,n); float nl=max(dot(n,uSun),0.); float nv=clamp(dot(n,V),0.,1.); float fl=uMood.z;
 vec3 moon=vec3(.32,.44,.62)*.80+vec3(1.6,2.,2.6)*fl; vec3 base=lm.rgb*(3.3*uDim)*mix(1.,uStr,smoothstep(.058,.10,open))*smoothstep(13.,4.2,p.y);
 vec3 amb=mix(vec3(.052,.046,.042),vec3(.070,.078,.094),n.y*.5+.5)*(.55+.45*open)+vec3(.10,.13,.17)*fl*open;
#ifdef VIEW
 amb+=vec3(.165,.175,.185);
#endif
#ifdef SKIN
 float fa=smoothstep(4.,11.,length(uEye-p)); amb+=vec3(.040,.046,.052); amb+=vec3(.022,.026,.031)*fa; base*=1.20; /* a body stands out a little more the further off it is, or you'd never see it coming along a dark wall */
#endif
 vec3 dif=moon*nl*sh+amb+base*(.45+.55*max(0.,n.y*.4+.6)); vec3 spc=vec3(0.); float sp=mix(180.,6.,sqrt(rough)); float sn=(sp+8.)*.040; vec3 H=normalize(V+uSun); spc+=moon*nl*sh*min(pow(max(dot(n,H),0.),sp)*sn,.9);
 for(int i=0;i<NL;i++){ if(uLc[i].w<0.) continue; vec3 L=uLp[i].xyz-p; float d2=dot(L,L); float r=uLp[i].w; if(d2>r*r) continue; float d=sqrt(d2); L/=d; float w=1.-d2/(r*r); float at=w*w*1.42/(4.2+d2); at*=mix(1.,smoothstep(.02,.62,L.y),uLc[i].w); float k=max(dot(n,L),0.); vec3 c=uLc[i].rgb*at;
 dif+=c*(k*.92+.08); vec3 h=normalize(V+L); spc+=c*k*pow(max(dot(n,h),0.),sp)*sn; }
 // every lamp that can reach this spot, listed by where the spot is. Each knows which places a wall hides from it
 { ivec2 cq=clamp(ivec2(floor((p.xz+n.xz*.3-uLMR.xy+16.)*.5)),ivec2(0),ivec2(63,73)); float up=p.x<-4.&&p.z<-8.?smoothstep(8.02,8.34,p.y+n.y*.12):smoothstep(4.62,5.02,p.y+n.y*.12); /* the big house has its upper floor higher than the walkways */
  for(int j=0;j<4;j++){ vec4 ids=texelFetch(uLI,cq+ivec2(j*64,0),0); if(ids.x>510.5) break; for(int e=0;e<4;e++){ int id=int(ids[e]+.5); if(id==511) break;
   vec4 a=texelFetch(uLD,ivec2(id,0),0); vec3 L=a.xyz-p; float d2=dot(L,L),r2=a.w*a.w; if(d2>r2) continue; vec4 lc=texelFetch(uLD,ivec2(id,1),0); vec2 vq=clamp((p.xz+n.xz*.45-a.xz)/(2.*a.w)+.5,0.,1.)*44.+2.; vec2 vv=textureLod(uLA,(vec2(float(id&15),float(id>>4))*48.+vq)/vec2(768.,1536.),0.).rg; float at=mix(vv.x,vv.y,up); if(at<.004) continue;
   float d=sqrt(d2); L/=d; float w=1.-d2/r2; at*=w*w*1.42/(4.2+d2); at*=mix(1.,smoothstep(.02,.62,L.y),lc.w); float k=max(dot(n,L),0.); vec3 c=lc.rgb*at;
#ifndef REFL
   if(float(id)==uLi.x) c*=mix(1.,mix(.22,1.,lshade(p,n,a.xyz)),uLi.y);
#endif
   dif+=c*(k*.84+.16); vec3 h=normalize(V+L); spc+=c*k*pow(max(dot(n,h),0.),sp)*sn; } } }
 float fr=pow(1.-nv,5.); vec3 F0=mix(vec3(.04),alb,met); vec3 F=F0+(1.-F0)*fr*(1.-rough*.75); vec3 rd=reflect(-V,n); 
#ifdef SKIN
 F*=1.-rough*.85; sn*=1.-rough*.8;
#endif
 vec3 env=skyc(rd,mix(1.,6.,rough))*(.25+.75*open)*(1.+fl*3.)+base*.5*(1.-rough*.5);
#ifdef VIEW
 { float a1=smoothstep(.10+rough*.25,.0,abs(rd.y-.62-.10*sin(atan(rd.x,rd.z)*2.))), a2=smoothstep(.16+rough*.3,.0,abs(rd.y-.12))*smoothstep(-.2,.7,sin(atan(rd.x,rd.z)*3.+1.)); env+=(vec3(.55,.68,.86)*a1*1.1+vec3(.62,.50,.36)*a2*.5)*(1.-rough*.65)+vec3(.045,.05,.058); }
#endif
#ifndef REFL
 if(wet>.01){ env*=mix(vec3(1.),vec3(.18,.21,.27),wet); if(uRf.x>0.&&abs(p.y-uRf.y)<.06){ vec2 q=scr*uRf.zw+n.xz*vec2(.10,.16)*(1.-.55*wet); vec4 m=texture(uRef,clamp(q,.002,.998)); vec3 mc=m.rgb/max(m.a,.02); mc*=mc*4.; env=mix(env,mc,m.a); } F=mix(F,vec3(.045)+vec3(.955)*pow(1.-nv,3.6),wet); }
#endif
 spc/=1.+.5*max(spc.r,max(spc.g,spc.b)); vec3 r=alb*(1.-met*.72)*dif*(1.-wet*.35)+env*F*(.55+.45*wet)+spc*mix(vec3(.06+.25*(1.-rough)),alb*1.6+.1,met)*(1.+.35*wet);
 r+=alb*pow(1.-nv,3.)*(base*.8+moon*.30*sh);
#ifdef SKIN
 r+=pow(1.-nv,2.4)*(moon*.045*(.4+.6*open)+base*.12+vec3(.052,.064,.082)*fa)*(.35+.65*max(0.,n.y*.5+.5));
#endif
 return r+em; }
// light hanging in the wet air around each lamp, worked out along the line of sight
vec3 glow(vec3 d, float l){ vec3 g=vec3(0.); if(uMood.w<=0.) return g; for(int i=0;i<6;i++){ if(uLc[i].w<0.) continue; vec3 q=uLp[i].xyz-uEye; float b=dot(q,d),h=sqrt(max(dot(q,q)-b*b,.30)); g+=uLc[i].rgb*(atan((l-b)/h)+atan(b/h))/h*exp(-h*.20)*mix(.22,1.,uLc[i].w)*mix(1.,.66,smoothstep(-.25,.25,d.y)); } g*=.0036*uMood.w; return g/(1.+max(g.r,max(g.g,g.b))*2.2); }
vec3 fog(vec3 c, vec3 p){ vec3 d=p-uEye; float l=length(d); d/=l; float f=1.-exp(-pow(l*uMood.x,1.35)); f*=1.-.6*smoothstep(1.,18.,p.y); vec3 fc=vec3(.015,.0185,.0245)*(1.+uMood.z*5.); return mix(c,fc,f); }
vec3 tone(vec3 x){ x=max(vec3(0.),x*uMood.y); x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return sqrt(clamp(x,0.,1.)); }`;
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
 vec4 w=m*vec4(aP,1.); vW=w.xyz; vO=aP; vN=mat3(m)*aN; vQ=aN; vC=aS.y==78.&&(aE.x==8.||aE.x==13.)?aC:pow(aC,vec3(2.2)); vM=int(aE.x+.5); vG=aE.y/255.; vA=aE.z/255.; vUV=aS.xy/255.;
 gl_Position=uVP*w;
#ifdef MATE
 gl_Position.z-=.144/max(gl_Position.w-.9,.35);
#endif
 }`;
const FS = `
in vec3 vW,vO,vN,vC,vQ; in vec2 vUV; in float vG,vA; flat in int vM; flat in vec4 vT; out vec4 o;
uniform mediump sampler2DArray uTex; uniform sampler2D uSign; uniform float uScale;
const float SC[15]=float[15](1.2,.52,.5,.27,.23,.72,2.6,.30,.8,1.,3.,1.,3.,.33,4.); const int LY[15]=int[15](0,1,2,3,4,5,6,7,8,0,11,0,9,10,11); vec4 T(vec2 u,float l){ return texture(uTex,vec3(u,l)); }
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 drops(vec2 p, float s){ vec2 i=floor(p*s),f=fract(p*s)-.5; float h=hh(i),t=fract(uTime*1.3+h*7.); vec2 c=f-(vec2(hh(i+3.),hh(i+9.))-.5)*.5; float d=length(c),w=exp(-abs(d-t*.42)*34.)*(1.-t); return c/(d+.02)*w*.55; }
#ifndef SKIN
// the flag of Brazil by its own rules: 20 by 14, the diamond 1.7 in from the edges, the globe 3.5, the band between two arcs, the motto from the sign sheet. c = across, down, light
vec3 brf(vec3 c){ vec2 p=vec2(c.x-.5,.5-c.y)*vec2(20.,14.); float w=clamp(fwidth(p.x)+fwidth(p.y),.01,3.)*.6; vec3 a=mix(vec3(.004,.235,.045),vec3(.80,.52,.006),1.-smoothstep(-w,w,(abs(p.x)/8.3+abs(p.y)/5.3-1.)*4.467)); float r=length(p); if(r<3.5+w*2.){ vec2 q=p+vec2(2.,7.); float d=length(q); vec3 b=vec3(.004,.022,.17); float bd=smoothstep(-w,w,d-7.95)*(1.-smoothstep(-w,w,d-8.75)); vec2 t=vec2((atan(q.x,q.y)+.145)/.80,(d-8.05)/.60); float l=t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.?1.-texture(uSign,vec2(106.+t.x*78.,58.-t.y*3.)/255.).r:0.; vec3 wh=mix(vec3(.72,.71,.66),vec3(.004,.20,.04),l*.95);
 if(w<.6){ float s=0.; const vec2 S[11]=vec2[11](vec2(.6,2.3),vec2(-2.6,-.4),vec2(-1.7,-1.2),vec2(-.4,-.7),vec2(.1,-1.6),vec2(-.5,-2.5),vec2(1.3,-1.7),vec2(1.9,-2.3),vec2(-1.4,-2.3),vec2(2.4,-1.5),vec2(.8,-2.8)); for(int i=0;i<11;i++) s=max(s,1.-smoothstep(.10,.10+w*2.,length(p-S[i]))); b=mix(b,vec3(.7),s); } b=mix(b,wh,bd); a=mix(a,b,1.-smoothstep(-w,w,r-3.5)); } return a*c.z*.86; }
#endif
#ifndef SKIN
#ifndef VIEW
float wa(float d,float w){ return 1.-smoothstep(-w,w,d); }
// a leaf from o, pointing a (from straight up towards +x), L long, W wide, bent by k
float wl(vec2 p,vec2 o,float a,float L,float W,float k){ p-=o; float c=cos(a),s=sin(a); p=vec2(c*p.x-s*p.y,s*p.x+c*p.y); float t=clamp(p.y/L,0.,1.),q=t*(1.-t); return abs(p.x-k*L*q)-W*q*(5.2-2.4*t)+max(0.,max(-p.y,p.y-L)); }
float wstar(vec2 p,float R){ float an=.6283185,a=abs(mod(atan(p.x,p.y)+an,2.*an)-an),r=length(p); return dot(vec2(cos(a),sin(a))*r-vec2(R,0.),normalize(vec2(.2245,.691))); }
void wall(int wm,vec2 uv,vec3 P,vec3 N,inout vec3 alb,inout vec2 b,inout float ro){
 float q=floor(vUV.x*255.+.5),am=vUV.y,up=step(5.65,P.y),fh=P.y-mix(1.5,5.8,up),ct=mix(5.54,9.4,up)-P.y,w=max(length(vec2(dFdx(uv.x),dFdy(uv.x))),length(vec2(dFdx(uv.y),dFdy(uv.y))))*.75+1e-4,dd=length(uEye-P),nr=smoothstep(9.,2.,dd); bool flr=abs(N.y)>.8; float fs=(abs(N.x)>abs(N.z)?N.x:-N.z)<0.?1.:-1.; if(flr) fs=1.;
 vec4 n1=T(uv*vec2(.13,.11)+.37,8.),n2=T(uv*.53+.11,8.),n3=T(uv*2.7,12.); vec3 col=vC; b=(n3.xy-.5)*.22*nr; ro=.86; float fg=mix(1.,.80+.57*n3.z,nr);
 float st=n1.w*.60+n2.w*.40+(flr?0.:.13*smoothstep(1.5,.0,ct)+.05*smoothstep(.5,.0,fh))+(am-.5)*.22, s1=smoothstep(.700,.716,st), ring=s1*(1.-smoothstep(.716,.750,st)), old=smoothstep(.44,.80,n1.w*.7+n2.w*.3);
 if(wm==1){ // ---- wallpaper
  float m=0.,g=0.,mn=.42; vec3 c1=col,c2=vec3(.36,.22,.055),c3=col,cm=vec3(-1.); vec2 p=vec2(uv.x,fh); float sat=0.;
  if(q<.5){ // damask: an ogee net with a palmette in every eye
   vec2 S=vec2(.27,.66); float ci=floor(p.x/S.x+.5),x=abs(p.x-ci*S.x),y=p.y+.5*S.y*mod(ci,2.); y=(fract(y/S.y)-.5)*S.y; float a=6.2831853*y/S.y,xb=S.x*(.5+.5*cos(a)); float sl=S.x*3.14159/S.y*sin(a),d=abs(x-xb)/sqrt(1.+sl*sl);
   if(x>xb){ x=S.x-x; y+=y>0.?-.5*S.y:.5*S.y; } vec2 e=vec2(x,y);
   float k=min(wl(e,vec2(-.004,-.01),0.,.19,.040,0.),min(wl(e,vec2(.0,-.02),.62,.165,.034,.5),wl(e,vec2(.0,-.035),1.25,.150,.030,.9))); k=min(k,min(wl(e,vec2(.0,-.06),2.05,.115,.026,.9),wl(e,vec2(-.002,-.10),2.75,.12,.018,.7))); k=min(k,wl(e,vec2(.012,.175),.45,.075,.018,.9)); k=min(k,length(e-vec2(0.,.205))-.016);
   m=max(wa(k,w),max(wa(abs(d-.004)-.0045,w),wa(abs(d-.021)-.0022,w)*.8)); m=mix(m,m*.72,wa(abs(k+.0075)-.0012,w)*smoothstep(.004,.0015,w)); c3=col*1.55+vec3(.034,.017,.006); sat=1.;
  } else if(q<1.5){ // a climbing holly: a winding stem, leaves left and right, berries
   vec2 S=vec2(.30,.48); float ci=floor(p.x/S.x+.5),x=p.x-ci*S.x,y=p.y+.37*S.y*ci; float A=6.2831853/S.y,X=.045*sin(y*A); float d=abs(x-X)*.88-.0042; float k=9.,bt=9.,vn=0.,sh=1.; mn=.22; float s0=floor(y/.12); for(int i=-1;i<1;i++){ float j=s0+float(i),yb=j*.12+.02,sd=mod(j,2.)<.5?1.:-1.; vec2 o=vec2(.045*sin(yb*A),yb); vec2 e=vec2((x-o.x)*sd,y-yb); float l=wl(e,vec2(0.),.92,.132,.027,-.30); vec2 le=vec2(cos(.92)*e.x-sin(.92)*e.y,sin(.92)*e.x+cos(.92)*e.y); float vx=le.x+.30*.132*le.y/.132*(1.-le.y/.132); l+=.0062*abs(sin(le.y*95.)); k=min(k,l); if(l<.0){ vn=max(vn,max(wa(abs(vx)-.0009,w),.6*wa(abs(abs(vx)*.8-fract(le.y*47.)*.0213+.004)-.0006,w))*smoothstep(.005,.0015,w)); sh=vx>0.?1.22:.84; } k=min(k,wl(e,vec2(.004,.03),-.35,.062,.022,.4)); vec2 bo=e-vec2(.040,-.006); bt=min(bt,min(length(bo)-.0085,min(length(bo-vec2(.017,-.006))-.0078,length(bo-vec2(.008,-.018))-.0080))); }
   m=wa(k,w); g=max(wa(d,w)*.8,0.)*(1.-m); c3=(col*2.5+vec3(.006,.012,.004))*sh*(1.+vn*.55)*(1.-.35*wa(abs(k+.0012)-.0009,w)*smoothstep(.005,.0015,w)); cm=col*2.5; c2=vec3(.20,.17,.06); float br=wa(bt,w)*smoothstep(.02,.006,w); c1=mix(col,vec3(.30,.020,.016),br); c1*=.90+.16*wa(abs(fract((p.x+p.y)*18.)-.5)*.055-.007,w)*smoothstep(.012,.004,w);
  } else if(q<2.5){ // burgundy silk stripes
   float f=fract(p.x/.22)*.22; float s=wa(abs(f-.11)-.052,w); float mo=sin((T(vec2(uv.x*.9,uv.y*.23),0.).w*5.+uv.y*9.+T(uv*.35,8.).w*9.)*6.); c3=col*1.75*(1.+.14*mo*smoothstep(.01,.003,w)); m=s; sat=1.; g=wa(abs(abs(f-.11)-.059)-.0022,w)*.75;
  } else if(q<3.5){ // red and cream
   float f=fract(p.x/.30)*.30; m=wa(abs(f-.15)-.072,w); c3=vec3(.52,.42,.27); g=wa(abs(abs(f-.15)-.090)-.004,w); c2=mix(col,vec3(.52,.42,.27),.0); c2=vec3(.50,.40,.25); vec2 e=vec2(f-.15,(fract((p.y+.15*mod(floor(p.x/.30),2.))/.30)-.5)*.30); float s=wa(wstar(e,.026),w); m*=1.-s*.9;
  } else { // sky, with small stars and fir trees gone old
   vec2 S=vec2(.24,.22); mn=.07; cm=vec3(.36,.36,.20); float r=floor(p.y/S.y); vec2 c=vec2(p.x/S.x+.5*mod(r,2.),p.y/S.y),i=floor(c); vec2 e=(fract(c)-.5)*S; float h=hh(i+3.); if(mod(i.x+floor(r*.5),3.)<.5){ float t=(e.y+.055)/.11,f=fract(clamp(t,0.,.999)*3.); float d=abs(e.x)-.040*(1.-t*.62)*(1.-f*.62)+max(0.,max(-t,t-1.))*.11; m=max(wa(d,w),wa(max(abs(e.x)-.005,abs(e.y+.062)-.010),w)); c3=vec3(.36,.42,.32); } else { float R=.020+.012*h; float ca=cos(h*2.),sa=sin(h*2.); m=wa(wstar(mat2(ca,sa,-sa,ca)*e,R),w); c3=vec3(.60,.50,.27); }
   col=mix(col,col*vec3(1.05,.93,.68),old*.55); }
  float far=smoothstep(.030,.012,w); if(cm.r<0.) cm=c3; alb=mix(mix(c1,cm,mn),mix(c1,c3,m),far); alb=mix(alb,c2,g*far); alb*=fg; ro=mix(.88,sat>.5?mix(.80,.42,m):.80,far);
  // the strips it was hung in: a hair of shadow, here and there an edge that lifts
  float su=fract(uv.x/.56+.31)*.56,sj=min(su,.56-su),lf=smoothstep(.62,.72,T(vec2(floor(uv.x/.56+.31)*.17,uv.y*.21),8.).w); alb*=1.-(.30+.30*lf)*wa(sj-.0009-.0015*lf,w)*smoothstep(.012,.003,w); alb*=1.+.22*lf*wa(abs(su-.006)-.003,w)*smoothstep(.01,.003,w);
  // age: faded where hands and shoulders brush, darker by the floor and up under the ceiling
  alb*=mix(1.,.80,old); float rub=smoothstep(.55,.0,abs(fh-1.15))*smoothstep(.46,.62,n2.w*.7+n3.w*.0+n1.z*.35); alb=mix(alb,(alb+vec3(.05,.045,.038))*1.02,rub*.5*(.4+am)); alb*=mix(.70,1.,smoothstep(.0,.45,ct))*mix(.72,1.,smoothstep(.05,.5,fh)); alb=mix(alb,alb*vec3(.70,.60,.46),s1*.45+ring*.45);
  float run=smoothstep(.34,.42,T(uv*vec2(.42,.09)+.2,8.).z)*smoothstep(2.2,.1,ct); alb*=1.-run*.42*(.3+am);
  // torn: the paper's pale back, then the bare boards behind it
  float tr=T(uv*vec2(.55,.20)+.63,8.).w*.72+T(uv*vec2(1.9,1.1)+.2,8.).w*.28+.05*smoothstep(1.4,.0,ct)+.05*wa(sj-.03,.03)+(am-.5)*.20; float hole=smoothstep(-w,w,(tr-.736)*.6),edg=smoothstep(-w,w,(tr-.720)*.6)-hole; 
  if(tr>.68){ vec4 wd=textureGrad(uTex,vec3(uv.x*.5+.1,uv.y*.5,2.),dFdx(uv)*.5,dFdy(uv)*.5); vec3 bd=vec3(.150,.082,.040)*wd.z*1.9; bd*=mix(1.,.55,smoothstep(.02,.0,(tr-.736)*.6)); alb=mix(alb,vec3(.33,.28,.20)*(.75+.5*n3.z),edg*.9); alb=mix(alb,bd,hole); ro=mix(ro,.8,hole+edg); b=mix(b,(wd.xy-.5)*1.1,hole); b.y-=edg*.5; }
 } else if(wm==2){ // ---- plaster
  vec4 k1=T(uv*.21+.4,10.),k2=T(uv*.75+.2,0.); b=(k2.xy-.5)*.40+(n3.xy-.5)*.20*nr; float h=abs(T(uv*.17+.13,8.).w+(n2.w-.5)*.16-.5),c=wa(h*.9-.0010,w*.55+.0004)*smoothstep(.60,.70,T(uv*.09+.6,8.).w)*smoothstep(.016,.003,w); float h2=abs(T(uv*.23+.71,8.).w+(n2.x-.5)*.10-.52); c=max(c,wa(h2*.9-.0008,w*.55+.0004)*smoothstep(.62,.72,T(uv*.11+.2,8.).w)*.8*smoothstep(.016,.003,w));
  alb=col*(.90+.20*n2.w)*(.93+.10*k2.z)*fg; alb=mix(alb,alb*vec3(.93,.84,.68),old*.45); alb*=1.-c*.68; alb=mix(alb,alb*vec3(.74,.60,.40),s1*.42+ring*.55); float mo=smoothstep(.735,.80,st)*smoothstep(.27,.36,n2.z); alb=mix(alb,vec3(.040,.046,.030),mo*.55); ro=.90;
  float ho=smoothstep(.742,.750,T(uv*.31+.52,8.).w*.75+n2.w*.25+(am-.5)*.14); if(ho>.0&&q>.5){ float lt=smoothstep(.45,.50,abs(fract(uv.y/.052)-.5)*2.*.62); alb=mix(alb,mix(vec3(.13,.08,.045),vec3(.018,.012,.009),lt),ho); b=mix(b,vec2(0.),ho); }
 } else if(wm==3){ // ---- glazed tiles, 15 cm, a green band two from the top
  vec2 p=vec2(uv.x,fh)/.15,i=floor(p),f=fract(p),e=min(f,1.-f)*.15; float h=hh(i+.5),h2=hh(i+7.5),near=smoothstep(.022,.006,w); bool bandR=i.y>11.5&&i.y<12.5; float d=min(e.x,e.y),gr=wa(d-.0022,w); gr=mix(.055,gr,near);
  vec3 c=col*(.84+.24*h)*mix(vec3(1.),vec3(1.05,.98,.84),h2*.6); if(bandR){ c=vec3(.030,.125,.070)*(.75+.5*h); vec2 m2=abs(f-.5); c*=1.+.9*wa(abs(m2.x+m2.y-.32)*.10-.004,w); } else if(i.y>10.5&&i.y<11.5){ float k=abs(f.x-.5)+abs(f.y-.5); c=mix(c,vec3(.035,.13,.075),wa((k-.17)*.10,w)*near); }
  float gz=T(vec2(uv.x,uv.y)*.8+h*.0,8.).w; c*=.86+.26*gz; float cr=wa(abs(T(uv*1.9+.3,8.).w-.5)*.10-.0006,w*.3+.0002)*smoothstep(.55,.7,h2)*smoothstep(.006,.0015,w); c=mix(c,vec3(.13,.095,.055),cr*.55);
  ro=.17+.12*n2.w; b=((T(uv*.9,8.).xy-.5)*.35+vec2(sign(f.x-.5)*smoothstep(.011,.001,e.x)*fs,sign(f.y-.5)*smoothstep(.011,.001,e.y))*.55*(1.-gr))*near;
  float br=wa(abs(dot(f-.5,vec2(cos(h*6.),sin(h*6.)))+(T(uv*2.1,8.).w-.5)*.35)*.15-.0007,w*.6)*step(h2,.10+am*.08); c=mix(c,vec3(.06,.045,.03),br*.85*near); c=mix(c,c*vec3(.72,.62,.44),smoothstep(.45,.0,fh)*.55+smoothstep(.68,.80,n1.w)*.3);
  alb=mix(c,vec3(.20,.175,.135)*(.7+.5*n3.z)*mix(1.,.55,smoothstep(.6,.0,fh)),gr); ro=mix(ro,.9,gr*near); float ms=step(hh(i+21.3),.010+am*.040)*step(.5,i.y)*near; if(ms>.5&&!bandR){ float rd=.5+.5*sin(uv.x*420.); alb=vec3(.155,.140,.115)*(.55+.6*n3.z)*(.8+.25*rd); alb*=mix(.35,1.,smoothstep(.0,.016,min(1.-f.y,(fs>0.?f.x:f.x))*.15)); ro=.95; b=vec2(cos(uv.x*420.)*.35,0.)+(n3.xy-.5)*.6; }
 } else if(wm==4){ // ---- painted boards. variant: 0 beaded, upright 1 whitewash, wide, upright 2 a floor, along z 3 a ceiling, along x 4 smooth painted panel 5 a floor along x
  bool vn=q>6.5; bool hz=q>4.5&&q<5.5||q>2.5&&q<3.5; float a=hz?uv.y:uv.x,l=hz?uv.x:uv.y,W=q<.5?.11:q<1.5?.21:q<3.5?.17:q<4.5?9.:q<5.5?.17:q<6.5?.24:9.; float i=floor(a/W),f=fract(a/W),h=hh(vec2(i,3.)),h2=hh(vec2(i,9.)),ln=1.; if(q>1.5&&q<2.5||q>4.5&&q<5.5){ float L=2.6,jl=l/L+h; float e=min(fract(jl),1.-fract(jl))*L; ln=e; h=hh(vec2(i,floor(jl)+17.)); }
  vec2 dx=vec2(dFdx(l),dFdx(a)),dy=vec2(dFdy(l),dFdy(a)); vec2 wu=q>3.5&&q<4.5?vec2(l*.5,a*.5):vec2(l*.45+h*7.,(floor(h2*6.)+.5+(f-.5)*.62)/6.); vec2 wg=q>3.5&&q<4.5?vec2(.5):vec2(.45,.62/(6.*W)); if(vn){ wu=vec2(l*.42,(2.5+.40*(abs(fract(a/.46)-.5)*4.-1.))/6.); wg=vec2(.42,.58); } /* veneer, one leaf mirrored against the next */ vec4 wd=textureGrad(uTex,vec3(wu,2.),dx*wg,dy*wg); vec3 wood=(q<1.5&&q>.5?vec3(.115,.085,.058):vec3(.135,.076,.038))*wd.z*2.*(.75+.5*h); if(q>5.5) wood=col*(.45+1.35*wd.z)*(.70+.6*h)*mix(vec3(1.),vec3(1.06,.98,.88),h2); if(vn) wood=col*(.52+1.20*wd.z)*(.86+.26*n2.w);
  float e=min(f,1.-f)*W; if(W>1.) e=1.; float gap=wa(min(e,ln)-.0016,w)*smoothstep(.03,.006,w)+.03*smoothstep(.006,.03,w)*step(W,1.); float bead=q<.5?wa(abs(e-.010)-.0016,w)*smoothstep(.02,.004,w):0.;
  float ag=am>.75?.50:am; float cv=n2.w*.42+T(vec2(a*2.6,l*.55)+h*3.,8.).w*.34+wd.z*.30-(ag-.5)*.24-(flr&&N.y>0.?.035:0.) + .03*smoothstep(.0,.02,e); float rubd=flr?0.:.07*smoothstep(.5,.0,abs(fh-1.05))*n1.z+.09*smoothstep(.35,.0,fh); cv-=rubd; float pt=q>5.5?0.:smoothstep(.375,.392,cv); float lip=pt*(1.-smoothstep(.392,.412,cv));
  vec3 pc=col*(.86+.24*h)*(.92+.12*wd.z)*fg; if(q>.5&&q<1.5){ float th=.50+.42*smoothstep(.2,.7,n2.w*.5+wd.z*.55); pc=mix(wood,col*(.9+.16*h),th); }
  if(q>1.5&&q<2.5&&col.r>.16){ pc=mod(i,2.)<.5?pc:pc*vec3(.94,.90,.80); }
  pc=mix(pc,pc*vec3(.80,.70,.52),s1*.40+ring*.40); pc*=mix(1.,.82,old); alb=mix(wood*(q>5.5?1.:.9),pc,pt); if(q>5.5){ alb*=mix(1.,.66,s1*.7+ring*.3)*mix(1.,.80,old); alb*=1.-(vn?0.:.75)*wa(length(vec2(min(f,1.-f)*W-.035,(fract(l/1.25+.2)-.5)*1.25))-.0045,w)*smoothstep(.012,.003,w); } alb*=1.+lip*.25; alb*=1.-gap*.86; alb*=1.-bead*.42; ro=mix(.85,q>3.5&&q<4.5?.60:.62,pt); ro=mix(ro,.9,q>.5&&q<1.5?1.:0.); if(vn) ro=.40+.22*n2.w; b=(wd.xy-.5)*mix(vn?.16:.8,q>3.5&&q<4.5?.12:.24,pt); if(q<3.5||q>4.5){ float sg=sign(f-.5)*smoothstep(.010,.0,e)*.6*smoothstep(.02,.005,w); vec2 sb=hz?vec2(0.,sg):vec2(sg*fs,0.); b=b.yx+sb; }
  if(flr&&N.y>0.){ alb*=mix(.62,1.12,smoothstep(.25,.70,n1.w*.6+n2.w*.4)); ro+=.08; if(am>.75){ vec2 gp=uv/.011,gi=floor(gp); float gh=hh(gi); float gl=step(.985-.03*smoothstep(.45,.7,n2.w),gh)*wa((length(fract(gp)-.5)-.33)*.011,w)*smoothstep(.007,.003,w); alb=mix(alb,gh>.993?vec3(.62,.42,.10):gh>.988?vec3(.50,.50,.52):vec3(.50,.05,.05),gl); ro=mix(ro,.25,gl); } } else if(!flr) alb*=mix(.74,1.,smoothstep(.0,.35,fh))*mix(.80,1.,smoothstep(.0,.35,ct));
 } else if(wm==5){ // ---- herringbone parquet, laid on the slant
  vec2 r=vec2(uv.x+uv.y,uv.y-uv.x)*.70711,p=r/.075; const float n=6.; vec2 c=floor(p),f=fract(p); float k=mod(c.x-c.y,2.*n); bool ho=k<n; float bl,ba; vec2 id; if(ho){ bl=(k+f.x)*.075; ba=f.y; id=vec2(c.x-k,c.y); } else { float m=2.*n-1.-k; bl=(m+f.y)*.075; ba=f.x; id=vec2(c.x,c.y-m+.5); }
  float h=hh(id*.37+4.),h2=hh(id*.61+9.),e=min(min(ba,1.-ba)*.075,min(bl,n*.075-bl)); vec2 gx=dFdx(r),gy=dFdy(r); if(!ho){ gx=gx.yx; gy=gy.yx; } vec2 sc=vec2(1.1,1.35); vec4 wd=textureGrad(uTex,vec3(bl*1.1+h*5.,(floor(h2*6.)+.5+(ba-.5)*.60)/6.,2.),gx*sc,gy*sc);
  float near=smoothstep(.024,.005,w); alb=col*(.62+.72*h)*mix(vec3(1.),vec3(1.12,.94,.76),h2)*mix(1.,wd.z*1.75,.85)*(ho?1.06:.92); float gp=mix(.035,wa(e-.0008,w),near); alb*=1.-gp*.80; float wr=smoothstep(.50,.72,n1.w*.55+n2.w*.45+(am-.5)*.2); ro=mix(.24,.60,wr)+.10*wd.w; alb=mix(alb,alb*1.10+vec3(.012,.010,.008),wr*.5); alb*=mix(1.,.62,s1*.6+ring*.4); b=((ho?wd.xy:wd.yx)-.5)*.22*nr+(n2.xy-.5)*.06; vec4 sc2=T(uv*.6+.3,11.); alb*=1.+(sc2.z-.8)*.30*nr*wr; b+=vec2(h-.5,h2-.5)*.035;
 } else if(wm==6){ // ---- slate flags, wet and salty
  vec2 p=uv+(vec2(n2.w,n2.z)-.5)*.030; float R=.52,j=floor(p.y/R),W=.62+.30*hh(vec2(j,5.)),x=p.x/W+hh(vec2(j,2.))*5.,i=floor(x); vec2 f=vec2(fract(x),fract(p.y/R)); float h=hh(vec2(i,j)+.5),h2=hh(vec2(i,j)+8.5),e=min(min(f.x,1.-f.x)*W,min(f.y,1.-f.y)*R); vec4 cl=T(uv*vec2(.8,1.5)+h*.0,10.),c2=T(uv*2.1+.3,8.); float near=smoothstep(.03,.006,w),gr=wa(e-.0065,w)*near+.03*(1.-near);
  alb=col*(.62+.70*h)*mix(vec3(1.12,1.,.88),vec3(.86,1.,1.14),h2)*(.55+.62*cl.z)*(.80+.4*c2.w); float ed=smoothstep(.030,.004,e); alb*=1.-ed*.20; alb=mix(alb,vec3(.050,.046,.042)*(.6+n3.z),gr*.9); b=((cl.xy-.5)*.75+(c2.xy-.5)*.35+vec2(sign(f.x-.5)*step(min(f.x,1.-f.x)*W,e+.001),sign(f.y-.5)*step(min(f.y,1.-f.y)*R,e+.001))*smoothstep(.020,.004,e)*.45)*mix(.35,1.,near); ro=.62;
  float pd=n1.w*.62+n2.w*.38+(am-.5)*.2-(h-.5)*.03-cl.w*.02; float we=smoothstep(.590,.612,pd),pu=smoothstep(.665,.690,pd); alb*=mix(1.,.50,we); ro=mix(ro,.30,we); ro=mix(ro,.07,pu); b*=mix(1.,.10,pu); float sp=T(uv*vec2(1.3,1.1)+.6,8.).w,sa=smoothstep(.50,.590,pd)*(1.-smoothstep(.585,.600,pd))*smoothstep(.50,.72,sp+(c2.z-.3)*.8); alb=mix(alb,vec3(.33,.34,.35)*(.6+.8*n3.z),sa*.34); alb*=1.+.35*smoothstep(.64,.76,sp)*(1.-we); ro=mix(ro,.95,sa);
 } else if(wm==7){ // ---- concrete blocks under old gloss paint
  vec2 p=vec2(uv.x,fh); float R=.20,j=floor(p.y/R),x=p.x/.40+.5*mod(j,2.),i=floor(x); vec2 f=vec2(fract(x),fract(p.y/R)); float ex=min(f.x,1.-f.x)*.40,ey=min(f.y,1.-f.y)*R,e=min(ex,ey),h=hh(vec2(i,j)+2.5),near=smoothstep(.03,.006,w),gr=wa(e-.006,w+.0015)*near+.05*(1.-near); vec4 cb=T(uv*1.3,12.),c2=T(uv*.7,10.);
  float cv=n2.w*.55+n1.w*.25+c2.z*.22+.05*h-(am-.5)*.24-.10*smoothstep(.35,.0,fh)-gr*.02,pt=smoothstep(.445,.460,cv),lip=pt*(1.-smoothstep(.460,.480,cv)); vec3 raw=vec3(.17,.165,.155)*(.40+.85*cb.z)*(.85+.3*h); vec3 pc=col*(.93+.12*h)*(.90+.14*cb.z)*mix(1.,.80,old); float ln=wa(abs(fh-1.10)-.022,w); pc=mix(pc,vec3(.36,.30,.18),ln*.9); 
  alb=mix(raw,pc,pt)*(1.+lip*.22); alb*=1.-gr*.45; alb=mix(alb,alb*vec3(.45,.42,.38),smoothstep(.5,.0,fh+(n2.w-.5)*.6)*.7); alb*=1.-smoothstep(.33,.40,n2.z*.6+n1.z*.4)*.3; ro=mix(.92,.48,pt); b=((cb.xy-.5)*mix(1.1,.45,pt)+vec2(sign(f.x-.5)*smoothstep(.016,.003,ex)*fs,sign(f.y-.5)*smoothstep(.016,.003,ey))*.55)*mix(.3,1.,near);
 } else if(wm==8){ // ---- the garage's floor
  vec4 cb=T(uv*.45,10.),c2=T(uv*1.7,12.); vec2 jt=abs(fract(uv/4.+.5)-.5)*4.; float jn=wa(min(jt.x,jt.y)-.006,w); float cr=wa(abs(n1.w+(n2.w-.5)*.22-.52)*.8-.0012,w*.6+.0004)*smoothstep(.60,.70,T(uv*.10+.6,8.).w)*smoothstep(.02,.004,w);
  alb=col*(.55+.50*cb.z)*(.78+.30*c2.z)*(.80+.36*n1.w); b=(cb.xy-.5)*.30+(c2.xy-.5)*.35*nr; ro=.80; float ol=T(uv*.21+.83,8.).w*.62+T(uv*.83+.2,8.).w*.38,o1=smoothstep(.660,.700,ol),o2=smoothstep(.720,.740,ol); alb*=mix(1.,.36,o1); alb=mix(alb,vec3(.010,.009,.009),o2*.85); ro=mix(ro,.42,o1); ro=mix(ro,.13,o2); b*=1.-.8*o2; float sl=smoothstep(.33,.41,T(uv*vec2(.5,.16)+.1,8.).z)*(1.-o1); alb*=1.+.10*sl; alb*=1.-max(jn*.8,cr*.7);
 } else { // ---- fitted carpet with a woven border. The room: Master Bedroom x -23..-11 z 17..28
  vec2 D=min(P.xz-vec2(-22.7,17.23),vec2(-11.23,27.7)-P.xz); float d=min(D.x,D.y),al=D.x<D.y?P.z:P.x; float near=smoothstep(.02,.005,w); vec2 pg=uv/.36; float od=mod(floor(pg.x)+floor(pg.y),2.); vec2 e=(fract(pg)-.5)*.36; vec2 ae=abs(e); float k=min(max(abs(length(e)-.055)-.006,0.),1.); k=min(k,wl(vec2(min(ae.x,ae.y),max(ae.x,ae.y)),vec2(0.,.012),0.,.045,.016,0.)); float m=od<.5?wa(k,w):wa(ae.x+ae.y-.020,w); alb=mix(col,col*2.3+vec3(.02,.012,.004),m*.75);
  float bd=wa(abs(d-.62)-.27,w); float t=fract(al/.30)*.30-.15; vec2 be=vec2(abs(t),d-.62); float lk=min(abs(length(vec2(abs(t)-.075,be.y))-.075)-.010,wl(vec2(abs(be.y),abs(t)),vec2(0.),0.,.075,.022,0.)); lk=min(lk,length(vec2(.15-abs(t),be.y))-.022); vec3 bc=mix(vec3(.022,.030,.050),vec3(.34,.23,.085),wa(lk,w)); bc=mix(bc,vec3(.34,.23,.085),max(wa(abs(abs(d-.62)-.215)-.012,w),wa(abs(abs(d-.62)-.255)-.006,w))); alb=mix(alb,bc,bd); vec4 pl=T(uv*3.1,6.); alb*=(.55+.72*pl.z)*mix(.62,1.10,smoothstep(.25,.70,n1.w*.5+n2.w*.5)); b=(pl.xy-.5)*.9*nr+(n2.xy-.5)*.35; ro=.98; alb=mix(alb,alb*vec3(.50,.44,.38),s1*.5); }
 // the playroom's corner, scorched near the ceiling
 float bn=up>.5?length((P-vec3(21.8,9.3,18.2))*vec3(1.,.85,1.))+(n2.w-.5)*1.5+(n1.w-.5)*.8:9.; if(bn<2.4&&P.z>18.&&wm<5){ float s=smoothstep(2.4,.9,bn); alb=mix(alb,alb*vec3(.55,.38,.24),smoothstep(2.4,1.5,bn)); alb=mix(alb,vec3(.013,.011,.010)*(.6+n3.z),smoothstep(1.55,.85,bn)); ro=mix(ro,.95,s); }
}
#endif
#endif
void main(){
#ifdef REFL
 if(vW.y<uRf.y+.015) discard;
#endif
 vec3 N=normalize(vN),n0=abs(normalize(cross(dFdx(vO),dFdy(vO))))*vec3(1.08,1.17,1.); int mt=vM; vec3 alb=vC; float ro=.8,me=0.,wet=0.; vec3 em=vec3(0.);
 vec2 uv=n0.y>n0.x&&n0.y>n0.z?vO.xz*vec2(1.,-1.):n0.x>n0.z?vec2(-vO.z,vO.y):vO.xy; bool gsw=false;
#ifndef SKIN
#ifndef VIEW
 if(mt==2){ float q=vUV.y*255.; if(q>71.5&&q<78.5){ float s=floor(vUV.x*255.+.5); bool up=n0.y>n0.x&&n0.y>n0.z; if(q<72.5) uv=up?vO.xz:vO.xy; else if(q>77.5) uv=vec2(vO.z,up?vO.x:vO.y); else if(q>76.5){ uv=vec2(vO.y,n0.x>n0.z?vO.z:vO.x); gsw=true; } else if(q>75.5) uv=up?vO.xz:vO.xy; else if(q>74.5) uv=vO.zy; else if(q>73.5){ uv=vec2(vO.z,up?vO.x:vO.y); gsw=up; } else uv=vO.xy; uv+=vec2(s*.37,s/1.5); } }
#endif
#endif

 int wm=0;
#ifndef SKIN
#ifndef VIEW
 if(mt>39){ wm=mt-39; mt=0; }
#endif
#endif
 if(mt==9){ alb=texture(uSign,vUV).rgb; alb*=alb; ro=.45; em=alb*vG*1.45; }
 else {
#ifndef SKIN
  if((mt==8||mt==13)&&abs(vUV.y*255.-78.)<.3) alb=brf(vC);
#endif
#ifdef SKIN
  vec3 tw=pow(abs(normalize(vQ)),vec3(4.)); tw/=tw.x+tw.y+tw.z; float ts=mt==12?4.6:mt==6?3.4:SC[mt], tl=float(LY[mt]); vec4 t=texture(uTex,vec3(vO.zy*ts,tl))*tw.x+texture(uTex,vec3(vO.xz*ts,tl))*tw.y+texture(uTex,vec3(vO.xy*ts,tl))*tw.z; vec4 t2=texture(uTex,vec3(vO.zy*1.7+.3,8.))*tw.x+texture(uTex,vec3(vO.xz*1.7+.3,8.))*tw.y+texture(uTex,vec3(vO.xy*1.7+.3,8.))*tw.z;
#else
  vec4 t; if(mt==6||mt==12){ vec3 tw=pow(abs(normalize(vQ)),vec3(4.)); tw/=tw.x+tw.y+tw.z; float ts=SC[mt]*uScale*(mt==6?1.6:1.),tl=float(LY[mt]); t=T(vO.zy*ts,tl)*tw.x+T(vO.xz*ts,tl)*tw.y+T(vO.xy*ts,tl)*tw.z; } else t=T(uv*SC[mt]*uScale,mt==13&&N.y>.9?13.:float(LY[mt]));
#endif
 vec2 b=(t.xy-.5)*2.; if(gsw) b=b.yx; float br=t.z*2.; bool gnd=N.y>.90&&(mt==1||mt==13||mt==5);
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
   if(gnd){ vec4 g2=texture(uTex,vec3(vW.xz*.043,8.)); float pd=smoothstep(.54,.62,g2.w+(t.w-.3)*.05); float op=texture(uLM,(vW.xz-uLMR.xy)*uLMR.zw).a; wet=mix(.17,.88,pd)*mix(.05,1.,smoothstep(.2,.5,op)); if(mt==1) wet*=1.-t.w*.55*(1.-pd); alb*=mix(1.,.42,wet); ro=mix(ro,.12,wet); b*=mix(.75,.05,pd);
   } else { ro=mix(ro,.80,.6); vec4 m1=T(uv*.137+.37,8.),m2=T(uv*.47+.11,8.),dr=T(uv*vec2(.31,.11)+.2,8.);
#ifndef SKIN
    if(mt==13&&abs(vUV.y*255.-79.)<.3){ vec2 tw=vQ.xz*vQ.xz; tw*=tw; tw/=tw.x+tw.y+1e-5; vec2 A=vec2(1.5,.17),B=vec2(4.2,.9); vec4 k1=T(vO.zy*A,8.)*tw.x+T(vO.xy*A,8.)*tw.y,k2=T(vO.zy*B+.4,8.)*tw.x+T(vO.xy*B+.4,8.)*tw.y; float rd=smoothstep(.30,.74,k1.z*.62+k2.z*.42); alb*=mix(.36,1.42,rd)*mix(.8,1.15,m2.w); b=(k1.xy-.5)*3.0+(k2.xy-.5)*1.7; ro=.93; } else
#endif
    if(mt==13){ float lm=dot(alb,vec3(.3,.59,.11)); alb=mix(vec3(lm),alb,.78)*mix(.92,1.08,m2.w); b*=.42; float fk=m1.w*.60+m2.w*.34+(t.z-.35)*.30; float e1=smoothstep(.640,.668,fk),r1=smoothstep(.612,.640,fk)-e1,e2=smoothstep(.690,.712,fk),r2=smoothstep(.668,.690,fk)-e2;
     vec3 cem=vec3(.165,.158,.148)*(.45+t.z*1.25); vec4 bk=T(uv*.72,5.); vec3 bc=mix(vec3(.150,.066,.042),vec3(.125,.112,.100),smoothstep(.35,.7,bk.w))*bk.z*1.9; alb=mix(alb,alb*1.5+.02,r1*.7); alb=mix(alb,cem,e1); alb=mix(alb,cem*.45,r2*.8*e1); alb=mix(alb,bc,e2); b=mix(b,(bk.xy-.5)*1.7,e2); b+=(r1+r2)*(m2.xy-.5)*3.5; ro=mix(ro,.93,e1); }
    float run=smoothstep(.40,.80,dr.z*.8+m2.w*.2)*.26; alb*=mix(vec3(1.),vec3(.42,.39,.35),run); alb=mix(alb,alb*vec3(.34,.38,.30),smoothstep(.52,.86,m2.w*.45+m1.w*.55)*.28);
    float dmp=smoothstep(.40,.70,dr.z*.62+m1.w*.34+(m2.w-.4)*.22); alb*=mix(vec3(1.),vec3(.60,.64,.62),dmp*.8); ro=mix(ro,.30,dmp*.72); b*=1.-dmp*.35; alb=mix(alb,vec3(.030,.046,.020)*(.5+t.z),smoothstep(.60,.80,dmp*.55+m2.w*.42)*.42); }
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

#ifndef SKIN
#ifndef VIEW
 if(wm>0) wall(wm,uv,vO,N,alb,b,ro); else if(mt==13&&vO.y<.95&&vO.x<-29.&&N.y<.5){ /* the cellar's stones: a wet foot, and salt that has bloomed out of them above it */ float h=vO.y+2.4,k=T(uv*.31+.2,8.).w*.6+T(uv*.93+.4,8.).w*.4,dm=smoothstep(1.15,.25,h+(k-.55)*2.2),sa=smoothstep(.56,.72,k)*smoothstep(2.3,1.2,h)*smoothstep(.35,.95,h); alb*=mix(1.,.46,dm); ro=mix(ro,.28,dm); alb=mix(alb,vec3(.34,.34,.33)*(.55+1.1*T(uv*3.1,12.).z),sa*.48); ro=mix(ro,.95,sa); }
#endif
#endif
  vec3 T=abs(N.y)>.95?vec3(1,0,0):normalize(cross(vec3(0,1,0),N)),B=cross(N,T); N=normalize(N+T*b.x*.8+B*b.y*.8); em=vC*vG*4.2*mix(.38,1.08,pow(max(dot(N,normalize(uEye-vW)),0.),1.3)); if(abs(vG*255.-159.)<.4){ em*=uStr; alb*=mix(.25,1.,uStr); } }
 alb=mix(alb,vT.rgb,max(vT.a,0.)); if(vT.a<0.){ float k=pow(abs(sin(vO.z*34.+vO.y*50.+texture(uTex,vec3(uv*2.,0.)).z*9.+uTime*1.4)),30.); alb=mix(alb*.8,vT.rgb*.22,.35); em+=vT.rgb*k*.85; ro=.25; me=.6; } { vec3 nx=dFdx(N),ny=dFdy(N); ro=sqrt(ro*ro+min(.22,(dot(nx,nx)+dot(ny,ny))*.55)); } /* fine bumps far off read as a rougher stone, not as glitter */ vec3 c=light(vW,N,alb,clamp(ro,.05,1.),me,wet,em,gl_FragCoord.xy); 
#ifdef VIEW
 o=vec4(tone(c),0.); /* no haze over your own hands */
#else
#ifdef REFL
 o=vec4(sqrt(clamp(fog(c,vW),0.,4.)*.25),1.);
#else
 o=vec4(tone(fog(c,vW)),1.);
#endif
#endif
}`;
// the street is stored tone mapped; this turns it back into light
const UNTONE = `vec3 lin(vec3 c){ c=min(c,1.); vec3 y=c*c,a=2.51-2.43*y,b=.59*y-.03; return max((b+sqrt(b*b+.56*y*a))/(2.*a),0.); }
`;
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
void main(){ q=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.); k=int(aD.w+.5); c=aB; vec3 p=aA.xyz; float s=aA.w; if(k==2||k>=5){ vec4 lm=textureLod(uLM,(p.xz-uLMR.xy)*uLMR.zw,0.); if(k==2) c.a*=smoothstep(s*.4+.2,s*1.3+.9,length(p-uEye)); c.rgb*=lm.rgb*3.2+(k==2?vec3(.10,.12,.15):vec3(.30,.32,.35)); }
 if(k==0&&s>.7) c.a*=smoothstep(s*.35,s*1.5,length(p-uEye));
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
    /* On Windows the wallpaper, panelling and tiles of this house take the chip longer to learn than all the rest together. There the game starts with plain walls and the full ones come in a moment later */ const PW = !PAD.on && this.px() && (globalThis.Z_PLAIN ?? (typeof navigator !== 'undefined' && !/Mac|iP(hone|ad|od)/.test(navigator.platform || ''))), FS1 = PW ? FS.replace('if(wm>0) wall(wm,uv,vO,N,alb,b,ro); else if', 'if') : FS; if (PW) this.wait = { n: 0, L: [['solid', H + VS, H + '#define NL (4)\n' + GLSL_LIGHT + FS], ['rsolid', H + VS, H + '#define NL 4\n#define REFL\n' + GLSL_LIGHT + FS]] };
    this.pr = {
      solid: this.prog(H + VS, H + '#define NL (4)\n' + GLSL_LIGHT + FS1), skin: this.prog(H + '#define SKIN\n' + VS, H + '#define NL (4)\n#define SKIN\n' + GLSL_LIGHT + FS), view: this.prog(H + VS, H + '#define NL (4)\n#define VIEW\n' + GLSL_LIGHT + FS),
      rsolid: this.prog(H + VS, H + '#define NL 4\n#define REFL\n' + GLSL_LIGHT + FS1), rskin: this.prog(H + '#define SKIN\n' + VS, H + '#define NL 4\n#define REFL\n' + GLSL_LIGHT + FS),
      dsolid: this.prog(H + VS, H + 'void main(){}'), dskin: this.prog(H + '#define SKIN\n' + VS, H + 'void main(){}'), xskin: this.prog(H + '#define SKIN\n#define MATE\n' + VS, H + 'uniform vec4 uCol; out vec4 o; void main(){ o=uCol; }'),
      sky: this.prog(H + FSQ.replace('DEPTH', '1.'), H + '#define NL 1\n' + GLSL_LIGHT + `in vec2 uv; out vec4 o; uniform vec3 uR,uU,uF; uniform vec2 uT,uFar; void main(){ vec2 p=uv*2.-1.; vec3 d=normalize(uF+uR*p.x*uT.x+uU*p.y*uT.y); vec4 s=textureLod(uSky,vec2(atan(d.x,-d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.1415927),0.); vec3 c=pow(s.rgb,vec3(1.6))*2.0+vec3(.50,.62,.85)*uMood.z*(.10+s.a*.9)*smoothstep(-.05,.3,d.y+.1); if(uFar.y>.001){ float az=atan(d.x,-d.z),da=az-uFar.x; da-=6.2831853*floor(da/6.2831853+.5); float rg=.075+.035*sin(az*3.1+1.)+.022*sin(az*7.7)+.010*sin(az*17.+2.); c+=vec3(.42,.50,.74)*uFar.y*exp(-da*da*3.2)*exp(-max(d.y-rg,0.)*5.5)*(.25+s.a*.9)*smoothstep(rg-.004,rg+.006,d.y); } o=vec4(tone(c),1.); }`),
      gen: this.prog(H + FSQ.replace('DEPTH', '0.'), H + SKYGEN), part: this.prog(H + PVS, H + PFS),
      down: this.prog(H + FSQ.replace('DEPTH', '0.'), H + UNTONE + `in vec2 uv; out vec4 o; uniform mediump sampler2D uA; uniform vec2 uPx,uQ; vec3 T(vec2 u){ vec4 t=texture(uA,min(u,uQ-uPx*.5)); vec3 c=lin(t.rgb); float m=max(c.r,max(c.g,c.b)); return c*(smoothstep(.75,3.4,m)*mix(.35,1.,t.a)/(1.+m*.30)); } void main(){ vec2 u=uv*uQ; vec3 c=(T(u+uPx*vec2(-1,-1))+T(u+uPx*vec2(1,-1))+T(u+uPx*vec2(-1,1))+T(u+uPx))*.25; o=vec4(sqrt(clamp(c,0.,4.)*.25),1.); }`),
      blur: this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform mediump sampler2D uA; uniform vec2 uPx,uQ; vec3 T(vec2 u){ vec3 c=texture(uA,clamp(u,vec2(0.),uQ-.5/vec2(textureSize(uA,0)))).rgb; return c*c; } void main(){ vec2 u=uv*uQ; vec3 c=T(u)*.227+(T(u+uPx*1.385)+T(u-uPx*1.385))*.316+(T(u+uPx*3.231)+T(u-uPx*3.231))*.0703; o=vec4(sqrt(c),1.); }`),
      // the last step. The street arrives tone mapped (so its edges are smooth); it is turned back into light, corners are shaded, mist and glow are added as light, and only then does it become a picture: neutral in the dark, soft at the top, colours kept
      comp: this.prog(H + FSQ.replace('DEPTH', '0.'), H + UNTONE + `in vec2 uv; out vec4 o; uniform mediump sampler2D uA,uG,uW,uO; uniform mediump sampler2D uV; uniform vec2 uQ; uniform float uVo; uniform vec4 uFx,uFl; uniform float uTime,uAO; uniform vec2 uPx;
float h1(vec2 p){ vec3 h3=fract(vec3(p.xyx)*.1031); h3+=dot(h3,h3.yzx+33.33); return fract((h3.x+h3.y)*h3.z); }
vec3 film(vec3 x){ vec4 v=vec4(x,dot(x,vec3(.27,.64,.09))); vec4 t=(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14); vec3 b=x*(t.w/max(v.w,1e-4)); float m=max(b.r,max(b.g,b.b)); if(m>1.) b=mix(vec3(t.w),b,clamp((1.-t.w)/max(m-t.w,1e-4),0.,1.)); return pow(clamp(mix(t.rgb,b,.55),0.,1.),vec3(1./2.2)); }
void main(){ vec2 d=uv-.5; float r2=dot(d,d); vec2 u=uv+d*r2*uFx.y*.35+vec2(sin(uv.y*18.+uTime*3.),cos(uv.x*16.+uTime*2.6))*.006*uFx.y; vec2 qm=uQ-uPx*.5; u=min(clamp(u,vec2(0.),vec2(1.))*uQ,qm);
 vec4 cg=texture(uA,u); vec3 c=cg.rgb; float ca=uFx.x*.006+uFx.y*.004; if(ca>.0002){ c.r=texture(uA,min(u+d*ca,qm)).r; c.b=texture(uA,min(u-d*ca,qm)).b; }
 { vec3 a=texture(uA,min(u+vec2(uPx.x,0.),qm)).rgb,b=texture(uA,u-vec2(uPx.x,0.)).rgb,e=texture(uA,min(u+vec2(0.,uPx.y),qm)).rgb,f=texture(uA,u-vec2(0.,uPx.y)).rgb; float mn=min(c.g,min(min(a.g,b.g),min(e.g,f.g))),mx=max(c.g,max(max(a.g,b.g),max(e.g,f.g))); float k=-.085*sqrt(clamp(min(mn,1.-mx)/max(mx,.02),0.,1.)); c=max((c+(a+b+e+f)*k)/(1.+4.*k),0.); }
 vec3 x=lin(c); if(uAO>.5){ float a=.14+.86*texture(uO,u).r; x*=mix(a*a,1.,smoothstep(.9,4.,dot(x,vec3(.3,.6,.1)))); }
 if(uVo>.5){ vec4 m=texture(uV,min(u,uQ-2.*uPx))*cg.a; x=x*(1.-m.a)+m.rgb*m.rgb*2.; }
 vec3 g=texture(uG,u).rgb,g2=texture(uW,u).rgb; x+=g*g*4.*.17+g2*g2*4.*.13;
 c=film(x*1.50); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,.93); c=mix(c,c*c*(3.-2.*c),.46); c*=mix(vec3(.965,1.,1.02),vec3(1.02,1.,.965),smoothstep(.04,.60,l));
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),uFx.z); c*=mix(.60,1.,smoothstep(1.05,.30,length(d*vec2(1.05,1.)))); c=mix(c,vec3(.36,.008,.010)*(.35+l),uFx.x*smoothstep(.14,.60,length(d))*.96); c=mix(c,uFl.rgb,uFl.a);
 vec2 q=gl_FragCoord.xy+fract(uTime)*61.; float n=h1(q)+h1(q+17.3)-1.; o=vec4(c+n*(.0045+.007*(1.-l)),1.); }`),
    };
    if (PAD.on) this.pr.world = this.prog(H + VS, H + '#define NL (4)\n#define WORLD\n' + GLSL_LIGHT + FS); // the map itself, without what only guns and bodies need
    this.pr.ao = this.prog(H + FSQ.replace('DEPTH', '0.'), H + `out vec4 o; uniform highp sampler2D uD; uniform vec4 uK; uniform vec2 uSz;
// Every depth is read by whole pixel number and placed at that pixel's own middle. Read by fraction, this half-size pass lands exactly between two pixels, each graphics chip rounds that its own way, and whole rows come out dark: lines right across the picture.
float lz(float d){ return uK.x/(uK.y-(d-.06)/.94); } vec3 PD(ivec2 i,vec2 s,float d){ float z=lz(d); return vec3(((vec2(i)+.5)*s*2.-1.)*uK.zw*z,z); } vec3 P(ivec2 i,vec2 s){ return PD(i,s,texelFetch(uD,i,0).r); }
void main(){ ivec2 S=ivec2(uSz+.5),M=S-1,I=min(ivec2(gl_FragCoord.xy)*2,M); vec2 s1=1./vec2(S); float d0=texelFetch(uD,I,0).r; if(d0<.0605||d0>.99995){ o=vec4(1.); return; } vec3 p=PD(I,s1,d0);
 vec3 a=P(min(I+ivec2(2,0),M),s1)-p,b=p-P(max(I-ivec2(2,0),ivec2(0)),s1),c=P(min(I+ivec2(0,2),M),s1)-p,d=p-P(max(I-ivec2(0,2),ivec2(0)),s1); vec3 dx=I.x<2||(I.x+2<=M.x&&abs(a.z)<abs(b.z))?a:b,dy=I.y<2||(I.y+2<=M.y&&abs(c.z)<abs(d.z))?c:d; vec3 n=cross(dy,dx); float nl=length(n); if(!(nl>1e-12)){ o=vec4(1.); return; } n/=nl; if(dot(n,p)>0.) n=-n;
 vec2 uv=(vec2(I)+.5)*s1; float R=.55, s=0., an=mod(mod(floor(gl_FragCoord.x),4.)*5.+mod(floor(gl_FragCoord.y),4.)*7.+floor(mod(gl_FragCoord.y,4.)*.5),16.)/16.*6.283; float rs=clamp(R/(p.z*uK.w)*.5,.004,.16); for(int i=0;i<9;i++){ float r=(float(i)+.5)/9.; float t=an+float(i)*2.4; vec2 q=uv+vec2(cos(t)*uK.w/uK.z,sin(t))*rs*sqrt(r); if(q.x<0.||q.y<0.||q.x>=1.||q.y>=1.) continue; ivec2 J=min(ivec2(q*vec2(S)),M); float dq=texelFetch(uD,J,0).r; if(dq<.0605) continue; vec3 v=PD(J,s1,dq)-p; float l2=dot(v,v); s+=max(0.,dot(v,n)-.012*p.z*.25-.01)/(l2+.012)*smoothstep(R*R*2.2,0.,l2)*.76; }
 float k=clamp(1.-s*.28,.12,1.); o=vec4(mix(k,1.,smoothstep(16.,34.,p.z)),k,k,1.); }`);
    this.pr.aob = this.prog(H + FSQ.replace('DEPTH', '0.'), H + `in vec2 uv; out vec4 o; uniform sampler2D uA; uniform vec2 uSz; void main(){ ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(uSz+.5)-1; float s=0.; for(int y=-2;y<2;y++) for(int x=-2;x<2;x++) s+=texelFetch(uA,clamp(p+ivec2(x,y),ivec2(0),m),0).r; o=vec4(vec3(s/16.),1.); }`);
    this.evao = gl.createVertexArray(); this.bt = this.tex(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 37, this.NB, 0, gl.RGBA, gl.FLOAT, null);
    this.sh = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, this.q.shadow, this.q.shadow, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.shf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sh, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    this.sl = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1024, 1024, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.slf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.slf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sl, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); this.SL = M.id(); this.li = [-1, 0]; for (const [t, f, n] of [['sst', 'ssf', this.q.shadow], ['slst', 'slsf', 1024]]) { this[t] = this.tex(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); this[f] = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this[f]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this[t], 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
    // sky, painted once
    this.sky = this.tex(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 2048, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sky, 0); gl.viewport(0, 0, 2048, 1024); gl.disable(gl.DEPTH_TEST); let p = this.use('gen'); gl.uniform3fv(p.u.uSun, SUN); this.full(); gl.bindTexture(gl.TEXTURE_2D, this.sky); gl.generateMipmap(gl.TEXTURE_2D);
    // particles
    this.pvao = gl.createVertexArray(); this.pvb = gl.createBuffer(); gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pvb); gl.bufferData(gl.ARRAY_BUFFER, this.pd.byteLength, gl.DYNAMIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(k, 1); } gl.bindVertexArray(null);
    this.lm = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); this.lmr = [0, 0, 1, 1]; this.sign = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 200, 200, 255]));
    this.w = this.h = 0;
  }
  tex(t, mn, mg) { const gl = this.gl, x = gl.createTexture(); gl.bindTexture(t, x); gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, mn); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, mg); if (mn === gl.NEAREST || mn === gl.LINEAR) { gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); } return x; }
  // Every shader is handed to the graphics chip at once and only asked about when it is needed (or at the end of loading): the chip works on them while the houses are built, instead of the page waiting for one after the other
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram(), S = [], T = this; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); S.push(h); gl.attachShader(p, h); }
    gl.linkProgram(p); let u = null; const q = { p, get u() { return u ||= T.fin(p, S, v + f); } }; (this.todo ||= []).push(q); return q;
  }
  fin(p, S, t) {
    const gl = this.gl; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { for (const h of S) if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error('Shader: ' + gl.getShaderInfoLog(h)); throw Error('Link: ' + gl.getProgramInfoLog(p)); } if (gl.deleteShader) for (const h of S) gl.deleteShader(h);
    const u = {}; for (const m of t.matchAll(/uniform\s+(?:\w+\s+)?\w+\s+([^;]+);/g)) for (let n of m[1].split(',')) { n = n.trim().replace(/\[.*/, ''); u[n] = gl.getUniformLocation(p, n); }
    gl.useProgram(p); const U = { uShadow: 0, uSky: 1, uLM: 2, uTex: 3, uSign: 4, uB: 5, uA: 6, uG: 7, uRef: 8, uShL: 9, uD: 10, uO: 11, uW: 13, uLD: 12, uLA: 13, uLI: 14, uV: 8 }; for (const n in U) if (u[n]) gl.uniform1i(u[n], U[n]); return u;
  }
  // browsers that can say whether a shader is done are asked, so the page never stands still waiting for one
  px() { return this.pxx ??= this.gl.getExtension('KHR_parallel_shader_compile') || 0; }
  isDone(q) { const x = this.px(); return !x || !!this.gl.getProgramParameter(q.p, x.COMPLETION_STATUS_KHR); }
  later() { const w = this.wait; if (!w || ++w.n % 15) return; const c = typeof RL === 'object' ? RL.cur : 0; if (!w.Q || w.c !== c) { w.c = c; w.Q = w.L.map(([n, v, f]) => [n, this.prog(v, f)]); this.todo = (this.todo || []).filter(p => !w.Q.some(q => q[1] === p)); return; } if (w.Q.every(q => this.isDone(q[1]))) { for (const [n, q] of w.Q) { q.u; const o = this.pr[n]; this.pr[n] = q; if (o && o.p) this.gl.deleteProgram(o.p); } this.wait = null; } }
  settled() { for (const q of this.todo || []) if (!this.isDone(q)) return false; return true; }
  ready() { const L = this.todo || []; this.todo = []; for (const q of L) q.u; } // (asks every shader for its places: a broken one stops loading, not the game)
  use(n) { const p = this.pr[n]; this.gl.useProgram(p.p); return p; }
  full() { const gl = this.gl; gl.bindVertexArray(this.evao); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  setTextures(t) { const gl = this.gl; this.ta = this.tex(gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(t.size) + 1 | 0, gl.RGBA8, t.size, t.size, t.layers);
    const HH = '#version 300 es\nprecision highp float;precision highp int;\n', Q = []; for (let l = 0; l < t.layers; l++) Q.push(this.prog(HH + FSQ.replace('DEPTH', '0.'), HH + '#define LAYER ' + l + '\n' + TEXGEN)); this.texq = { t, Q }; if (!this.px()) this.paintTex(); }
  // the wall pictures are painted by the chip itself. Their sixteen little programs are handed over early and used when they are ready
  paintTex() { const q = this.texq; if (!q) return; this.texq = null; const gl = this.gl, { t, Q } = q; this.todo = (this.todo || []).filter(p => !Q.includes(p)); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, t.size, t.size); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); for (let l = 0; l < t.layers; l++) { const P = Q[l], e = P.u.uE; gl.useProgram(P.p); gl.uniform1f(e, 1 / t.size); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.ta, 0, l); this.full(); gl.deleteProgram(P.p); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.ta); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
  setLightMap(w, h, data, rect) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.lm); if (this.lmw === w && this.lmh === h) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); this.lmw = w; this.lmh = h; this.lmr = rect; }
  setSigns(cv) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.sign); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); }
  mesh(m) {
    const gl = this.gl, k = m.pack(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, k.v, gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, k.i, gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 28, 12); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 28, 16); gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, false, 28, 20); gl.vertexAttribPointer(4, 3, gl.UNSIGNED_BYTE, false, 28, 24); for (let a = 0; a < 5; a++) gl.enableVertexAttribArray(a); gl.bindVertexArray(null); const lt = this.lighter(m, vb);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.p[i]); hi[i % 3] = Math.max(hi[i % 3], m.p[i]); }
    return { vao, vb, ib, n: k.n, t: k.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, lo, hi, fine: m.fine || 0, lt, cx: (lo[0] + hi[0]) / 2, cz: (lo[2] + hi[2]) / 2 };
  }
  // a lighter copy for far away and for shadows: the same corners, with those that lie within a hair of each other taken as one
  lighter(m, vb) {
    const P = m.p, I = m.i, n = I.length; if (m.fine || m.low || n < 7200 || Mesh.low || this.ltOff) return null; const gl = this.gl, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < lo[k]) lo[k] = P[i]; if (P[i] > hi[k]) hi[k] = P[i]; } const c = Math.max(.004, hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) * .011), nv = P.length / 3, R = new Uint32Array(nv), H = new Map(), q = 1 / c;
    for (let v = 0; v < nv; v++) { const o = v * 3, N = m.n, ax = Math.abs(N[o]), ay = Math.abs(N[o + 1]), az = Math.abs(N[o + 2]), f = ax > ay && ax > az ? (N[o] > 0 ? 0 : 1) : ay > az ? (N[o + 1] > 0 ? 2 : 3) : N[o + 2] > 0 ? 4 : 5, k = ((((P[o] - lo[0]) * q | 0) * 1031 + ((P[o + 1] - lo[1]) * q | 0)) * 1031 + ((P[o + 2] - lo[2]) * q | 0)) * 192 + (m.e[o] & 31) * 6 + f, h = H.get(k); if (h === undefined) { H.set(k, v); R[v] = v; } else R[v] = h; }
    const J = []; for (let i = 0; i < n; i += 3) { const a = R[I[i]], b = R[I[i + 1]], d = R[I[i + 2]]; if (a !== b && b !== d && a !== d) J.push(a, b, d); } if (J.length > n * .72) return null; const vao = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); const big = nv > 65535; gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big ? new Uint32Array(J) : new Uint16Array(J), gl.STATIC_DRAW); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 28, 12); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 28, 16); gl.vertexAttribPointer(3, 3, gl.UNSIGNED_BYTE, false, 28, 20); gl.vertexAttribPointer(4, 3, gl.UNSIGNED_BYTE, false, 28, 24); for (let a = 0; a < 5; a++) gl.enableVertexAttribArray(a); gl.bindVertexArray(null); return { vao, ib, n: J.length, t: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
  }
  free(m) { if (m.lt) { this.gl.deleteVertexArray(m.lt.vao); this.gl.deleteBuffer(m.lt.ib); } const gl = this.gl; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); }
  // ten bits a colour cost the same as eight and leave no steps in a dark wall; mist and glow are kept in half floats. Whatever this chip can't draw into falls back to eight
  fmt(s) { const gl = this.gl, ok = (F, ty, ms) => { if (!F || !ty) return false; const g = gl.createFramebuffer(); let t, b, r; gl.getError(); gl.bindFramebuffer(gl.FRAMEBUFFER, g); if (ms) { b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, F, 16, 16); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, b); } else { t = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, F, 16, 16, 0, gl.RGBA, ty, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); } r = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE && !gl.getError(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(g); if (t) gl.deleteTexture(t); if (b) gl.deleteRenderbuffer(b); return r; };
    this.ten = ok(gl.RGB10_A2, gl.UNSIGNED_INT_2_10_10_10_REV) && ok(gl.RGB10_A2, 1, s); this.f16 = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) && ok(gl.RGBA16F, gl.HALF_FLOAT); }
  resize(w, h) {
    if (w === this.w && h === this.h) return; const gl = this.gl; this.w = w; this.h = h; for (const k of ['rc', 'rd', 'rz']) if (this[k]) gl.deleteRenderbuffer(this[k]); for (const k of ['ct', 'b0', 'b1', 'w0', 'w1', 'rt']) if (this[k]) gl.deleteTexture(this[k]);
    this.mf ||= gl.createFramebuffer(); this.cf ||= gl.createFramebuffer(); this.f0 ||= gl.createFramebuffer(); this.f1 ||= gl.createFramebuffer(); const s = this.ms ||= Math.min(this.q.msaa, gl.getParameter(gl.MAX_SAMPLES)); if (this.ten === undefined) this.fmt(s);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mf); this.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, this.ten ? gl.RGB10_A2 : gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc);
    this.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd); if (!this.okF && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Screen buffer not supported');
    const T = (f, a, b, k) => { const t = this.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); if (k === 1 && this.ten) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, a, b, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null); else if (k === 2 && this.f16) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, a, b, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, a, b, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return t; };
    { if (this.dt) gl.deleteTexture(this.dt); this.dt = this.tex(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); this.df ||= gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.df); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.dt, 0); if (!this.okF && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) this.noAO = 1; this.okF = 1; if (this.ot) gl.deleteTexture(this.ot); this.ow = w >> 1; this.oh = h >> 1; this.of ||= gl.createFramebuffer(); this.ot = T(this.of, this.ow, this.oh); if (this.o2) gl.deleteTexture(this.o2); this.o2f ||= gl.createFramebuffer(); this.o2 = T(this.o2f, this.ow, this.oh); } this.bw = Math.max(1, w >> 2); this.bh = Math.max(1, h >> 2); { if (this.vt) gl.deleteTexture(this.vt); this.vf ||= gl.createFramebuffer(); this.vt = T(this.vf, this.bw, this.bh, 2); } this.ct = T(this.cf, w, h, 1); this.b0 = T(this.f0, this.bw, this.bh, 2); this.b1 = T(this.f1, this.bw, this.bh, 2); this.w0f ||= gl.createFramebuffer(); this.w1f ||= gl.createFramebuffer(); this.w0 = T(this.w0f, Math.max(1, w >> 4), Math.max(1, h >> 4), 2); this.w1 = T(this.w1f, Math.max(1, w >> 4), Math.max(1, h >> 4), 2); this.rw = Math.max(1, w * .38 | 0); this.rh = Math.max(1, h * .38 | 0); this.rf ||= gl.createFramebuffer(); this.rt = T(this.rf, this.rw, this.rh); this.rz = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rz); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, this.rw, this.rh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rz);
  }
  begin() { this.list.length = 0; this.view.length = 0; this.dn = 0; this.skins.clear(); this.nb = 0; this.np = 0; this.lights.length = 0; }
  // the same few hundred slips are used again every frame, so the browser has nothing to sweep up
  slip(mesh, m, o) { const L = this.slips ||= [], d = L[this.dn] ||= { mesh: null, m: new Float32Array(16), o: null, lo: false }; this.dn++; d.mesh = mesh; d.m.set(m); d.o = o; d.lo = false; return d; }
  no(mesh, m) { if (mesh && m && m[0] === m[0] && m[5] === m[5] && m[12] === m[12] && m[13] === m[13] && m[14] === m[14]) return false; const L = this.noDraw ||= { n: 0, at: [] }; if (!L.n++ || L.n % 600 === 0) { const e = String(new Error().stack || '').split('\n').slice(3, 6).join(' < ').slice(0, 400); if (L.at.length < 8 && !L.at.includes(e)) { L.at.push(e); console.warn('left out of the picture:', mesh ? 'no place' : 'no shape', e); } } return true; }
  draw(mesh, m, o) { if (this.no(mesh, m)) return; this.list.push(this.slip(mesh, m, o)); }
  drawView(mesh, m, o) { if (this.no(mesh, m)) return; this.view.push(this.slip(mesh, m, o)); }
  // mats: 12 bone matrices, tint: rgba mix
  skin(mesh, mats, tint) { if (!mesh || !mats) { this.no(null, null); return; } let l = this.skins.get(mesh); if (!l) this.skins.set(mesh, l = []); l.push(mats, tint); }
  light(x, y, z, r, cr, cg, cb) { this.lights.push([x, y, z, r, cr * 5, cg * 5, cb * 5, 0]); }
  part(x, y, z, s, r, g, b, a, dx, dy, dz, k) { if (this.np >= this.maxP) return; const d = this.pd, o = this.np++ * 12; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = s; d[o + 4] = r; d[o + 5] = g; d[o + 6] = b; d[o + 7] = a; d[o + 8] = dx; d[o + 9] = dy; d[o + 10] = dz; d[o + 11] = k; }
  static(chunks) { this.chunks = chunks; }
  vis(c, vp) { // box against frustum
    for (let s = 0; s < 5; s++) { const ax = s >> 1, sg = s & 1 ? -1 : 1; const a = vp[3] + sg * vp[ax], b = vp[7] + sg * vp[4 + ax], d = vp[11] + sg * vp[8 + ax], e = vp[15] + sg * vp[12 + ax]; if (a * (a > 0 ? c.hi[0] : c.lo[0]) + b * (b > 0 ? c.hi[1] : c.lo[1]) + d * (d > 0 ? c.hi[2] : c.lo[2]) + e < 0) return false; } return true;
  }
  el(m, inst) { const gl = this.gl; gl.bindVertexArray(m.vao); if (inst) gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.t, 0, inst); else gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); this.stats.tris += m.n / 3 * (inst || 1); this.stats.calls++; }
  bind(u, t, x) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(t, x); }
  common(p) { const gl = this.gl, u = p.u; gl.uniformMatrix4fv(u.uSM, false, this.SM); gl.uniform3fv(u.uEye, this.eye); gl.uniform3fv(u.uSun, SUN); gl.uniform4fv(u.uLMR, this.lmr); gl.uniform4fv(u.uLp, this.lp); gl.uniform4fv(u.uLc, this.lc); gl.uniform4fv(u.uMood, this.mood); gl.uniform1f(u.uTime, this.time % 600); gl.uniform4fv(u.uRf, this.rfu); if (u.uLD) { gl.uniform1f(u.uDim, this.dimv ?? 1); gl.uniform1f(u.uStr, Street.k); } if (u.uSL) { gl.uniformMatrix4fv(u.uSL, false, this.SL); gl.uniform2f(u.uLi, this.li[0], this.li[1]); } }
  // is this thing in the picture, and big enough at that distance to be worth drawing? (vp: the view it is drawn for, k: how small counts as nothing)
  cull(list, vp, ey, k, far, see) {
    const out = []; for (const d of list) { const q = d.mesh, m = d.m; if (q.rad === undefined) { q.rad = hypot(q.hi[0] - q.lo[0], q.hi[1] - q.lo[1], q.hi[2] - q.lo[2]) / 2; q.mx = (q.lo[0] + q.hi[0]) / 2; q.my = (q.lo[1] + q.hi[1]) / 2; q.mz = (q.lo[2] + q.hi[2]) / 2; }
      const s = q.rad * Math.sqrt(Math.max(m[0] * m[0] + m[1] * m[1] + m[2] * m[2], m[4] * m[4] + m[5] * m[5] + m[6] * m[6], m[8] * m[8] + m[9] * m[9] + m[10] * m[10])), a = q.mx, b = q.my, c = q.mz, x = m[0] * a + m[4] * b + m[8] * c + m[12], y = m[1] * a + m[5] * b + m[9] * c + m[13], z = m[2] * a + m[6] * b + m[10] * c + m[14];
      if (ey) { const l = hypot(x - ey[0], y - ey[1], z - ey[2]); d.lo = l > 6 && s < l * .16; if (s < l * k || (far && l - s > far) || (see && !See.box(x, y, z, s))) continue; }
      let ok = true; for (let i = 0; i < 4 && ok; i++) { const ax = i >> 1, g = i & 1 ? -1 : 1, A = vp[3] + g * vp[ax], B = vp[7] + g * vp[4 + ax], C = vp[11] + g * vp[8 + ax], E = vp[15] + g * vp[12 + ax]; if (A * x + B * y + C * z + E < -s * Math.sqrt(A * A + B * B + C * C)) ok = false; } if (ok) out.push(d); } return out;
  }
  objs(p, list, lt) { const gl = this.gl; for (const d of list) { const o = d.o; gl.uniformMatrix4fv(p.u.uM, false, d.m); if (p.u.uTint) gl.uniform4fv(p.u.uTint, o && o.tint || Z4); if (p.u.uScale) gl.uniform1f(p.u.uScale, o && o.scale || 1); this.el(d.mesh.lt && (lt || d.lo) ? d.mesh.lt : d.mesh); } }
  // cam: {eye, yaw, pitch, roll, fov, vfov}
  render(cam, W, H) {
    const gl = this.gl; this.stats.tris = this.stats.calls = 0; const aw = Math.max(64, W * this.scale & ~15), ah = Math.max(64, H * this.scale & ~15); this.resize(aw, ah); const dy = clamp(this.dyn || 1, .4, 1), w = Math.max(64, aw * dy + 8 & ~15), h = Math.max(64, ah * dy + 8 & ~15), qx = w / aw, qy = h / ah; this.pw = w; this.ph = h; this.eye = cam.eye; const gy = cam.gy || 0, mir = this.q.mirror && !cam.nomir && (G.mode === 'menu' || this.wetView(cam, gy, W / H)); this.mood = [cam.fog || .019, cam.exp || 2.0, this.flash || 0, this.q.glow];
    const asp = W / H; M.persp(this.P, cam.fov, asp, .08, 260); const m = M.trs(M.id(), ...cam.eye, cam.yaw, cam.pitch, cam.roll || 0); M.inv(this.V, m); M.mul(this.VP, this.P, this.V); const R = [m[0], m[1], m[2]], U = [m[4], m[5], m[6]], F = [-m[8], -m[9], -m[10]];
    { // the first four places are for lights that move; the next four are the nearest fixed lamps, only for rain and particles. Walls and floors take their lamps from the table by place (Lamps), so nothing dims as you walk past it
      const E = cam.eye, T = this.time, L = []; this.dimv = this.dimv === undefined ? this.dim ?? 1 : this.dimv + clamp((this.dim ?? 1) - this.dimv, -1, 1) * Math.min(1, Math.max(.004, Math.min(.1, T - (this.dimT ?? T))) * 5); this.dimT = T; Lamps.frame(this, T); for (const l of this.lights) L.push([hypot(l[0] - E[0], l[1] - E[1], l[2] - E[2]), l]); L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, 4); while (L.length < 4) L.push([0, null]);
      const K = Lamps.near(E), n = 12, cut = Math.min(44, K[n] ? K[n][0] : 44), mp = this.mp ||= new Float32Array(60), mc = this.mc ||= new Float32Array(60); let j = 0; for (let k = 0; k < n; k++) { const o = K[k]; if (!o || o[0] >= cut) break; const f = smooth(cut, cut * .78, o[0]), q = o[1] * 4, d = Lamps.d; for (let e = 0; e < 4; e++) { mp[j * 4 + e] = d[q + e]; mc[j * 4 + e] = e < 3 ? d[2048 + q + e] * f : d[2048 + q + 3]; } j++; } for (let k = 0; k < 3; k++) { const l = L[k][1]; if (!l || l[3] < 1) continue; mp.set([l[0], l[1], l[2], l[3]], j * 4); mc.set([l[4], l[5], l[6], 0], j * 4); j++; } this.mn = j; for (; j < 15; j++) mc[j * 4 + 3] = -1;
      const c4 = K[4] ? K[4][0] : 99; for (let k = 0; k < NLT; k++) { if (k < 4) { const l = L[k][1]; this.lp.set(l ? [l[0], l[1], l[2], l[3]] : [0, -99, 0, 1], k * 4); this.lc.set(l ? [l[4], l[5], l[6], l[7] || 0] : [0, 0, 0, -1], k * 4); } else { const o = K[k - 4]; if (!o) { this.lp.set([0, -99, 0, 1], k * 4); this.lc.set([0, 0, 0, -1], k * 4); continue; } const f = smooth(c4, c4 * .7, o[0]), q = o[1] * 4, d = Lamps.d; this.lp.set(d.subarray(q, q + 4), k * 4); this.lc.set([d[2048 + q] * f, d[2049 + q] * f, d[2050 + q] * f, d[2051 + q]], k * 4); } }
    }
    // bone rows, whoever is in the picture first
    See.at(cam.eye);
    const rows = [], /* bodies that share a far-off shape stand side by side in the list, so one call draws all their shadows, and one their reflections */ near1 = (a, b) => (a[0].lk || 0) - (b[0].lk || 0), runs = (i, j) => { const L = []; for (const w of rows) if (w[j] > 0) { const m = w[0].lod || w[0], a = w[1] + (i ? w[i] : 0), q = L[L.length - 1]; if (q && q[0] === m) q[2] = a + w[j] - q[1]; else L.push([m, a, w[j]]); } return L; }; for (const [mesh, l0] of [...this.skins].sort(near1)) { const row = this.nb, [l, nv, sa, sn] = See.sort(l0, this.VP, cam.eye); for (let k = 0; k < l.length; k += 2) { if (this.nb >= this.NB) break; const o = this.nb++ * 148; for (let b = 0; b < 12; b++) { const a = l[k][b]; const q = o + b * 12; this.bones[q] = a[0]; this.bones[q + 1] = a[4]; this.bones[q + 2] = a[8]; this.bones[q + 3] = a[12]; this.bones[q + 4] = a[1]; this.bones[q + 5] = a[5]; this.bones[q + 6] = a[9]; this.bones[q + 7] = a[13]; this.bones[q + 8] = a[2]; this.bones[q + 9] = a[6]; this.bones[q + 10] = a[10]; this.bones[q + 11] = a[14]; } this.bones.set(l[k + 1] || Z4, o + 144); } { const n = this.nb - row; if (n) rows.push([mesh, row, n, Math.min(nv, n), sa, Math.min(sn, n - sa)]); } }
    if (PAD.on && this.np) { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, this.pvb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pd.subarray(0, this.np * 12)); } this.bind(5, gl.TEXTURE_2D, this.bt); if (this.nb) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 37, this.nb, gl.RGBA, gl.FLOAT, this.bones.subarray(0, this.nb * 148));
    // Moon shadows. The hill itself is drawn into a map of its own, a few pieces a frame, only when you have walked on far enough; each frame's map is a copy of that with the people and moving things drawn on top, and nothing at all is redrawn while nothing moves
    let shr = null; const half = this.q.half; gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND); let p; this.sf = (this.sf || 0) + 1; const copy = (a, b, n) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b); gl.blitFramebuffer(0, 0, n, n, 0, 0, n, n, gl.DEPTH_BUFFER_BIT, gl.NEAREST); if (this.cpOk === undefined) this.cpOk = !gl.getError(); return this.cpOk; }, still = L => { gl.clear(gl.DEPTH_BUFFER_BIT); for (const k of L) this.el(k.low || k); }, into = (f, n, VP) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, n, n); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); p = this.use('dsolid'); gl.uniformMatrix4fv(p.u.uVP, false, VP); gl.uniformMatrix4fv(p.u.uM, false, ID); }, movers = (VP, list) => { this.objs(p, list, 1); if (rows.length) { p = this.use('dskin'); gl.uniformMatrix4fv(p.u.uVP, false, VP); for (const [mesh, row, n] of shr ||= runs(4, 5)) { gl.uniform1i(p.u.uRow, row); this.el(mesh, n); } } gl.disable(gl.POLYGON_OFFSET_FILL); }, sig = l => { let v = rows.length ? -this.sf : l.length; if (v >= 0) for (const d of l) { const m = d.m; v = (v * 31 + m[12] * 911 + m[13] * 577 + m[14] * 353 + m[0] * 97 + m[8] * 61 + m[6] * 41) % 1e9; } return v; };
    { const S = 40, N = this.q.shadow, q = this.ss ||= { x: 1e9, z: 0, key: -1, SM: M.id(), n: -1 }, yaw = Math.atan2(SUN[0], SUN[2]), pit = -Math.asin(SUN[1]); let key = 0, i = 0; for (const k of this.chunks || []) { i++; if (k.fine !== 1 && this.vis(k, CUBE)) key = (key * 33 + i) % 1e9; } const dirty = hypot(q.x - cam.eye[0], q.z - cam.eye[2]) > 6.5 || key !== q.key || this.smDirty;
      if (q.n < 0 && dirty) { this.smDirty = 0; q.key = key; q.x = cam.eye[0]; q.z = cam.eye[2]; const lm = M.trs(M.id(), 0, 0, 0, yaw, pit, 0), li = M.inv(M.id(), lm), c = M.pt(li, q.x + F[0] * 6, 0, q.z + F[2] * 6), px = 2 * S / N; c[0] = Math.round(c[0] / px) * px; c[1] = Math.round(c[1] / px) * px; const o = M.ortho(M.id(), c[0] - S, c[0] + S, c[1] - S, c[1] + S, -c[2] - 70, -c[2] + 70); M.mul(q.SM, o, li); q.L = (this.chunks || []).filter(k => k.fine !== 1 && this.vis(k, q.SM)); q.n = 0; }
      this.bind(0, gl.TEXTURE_2D, null); if (q.n >= 0) { into(this.ssf, N, q.SM); if (!q.n) gl.clear(gl.DEPTH_BUFFER_BIT); const all = !this.smOk || hypot(this.sx - q.x, this.sz - q.z) > 14; let t = 0; while (q.n < q.L.length && (all || t < 9e4)) { const k = q.L[q.n++]; t += (k.low || k).n / 3; this.el(k.low || k); } gl.disable(gl.POLYGON_OFFSET_FILL); if (q.n >= q.L.length) { q.n = -1; q.nw = 1; this.sx = q.x; this.sz = q.z; this.SM.set(q.SM); } }
      if (q.n < 0 && (q.nw || !half || this.sf % (this.q.shq || 2) === 1)) { const L = this.cull(this.list.filter(d => !(d.o && d.o.noshadow) && !cabIn(d.m)), this.SM, cam.eye, PAD.on ? .030 : .012, PAD.on ? 14 : 20), g = sig(L); if (q.nw || g !== q.g) { q.g = g; q.nw = 0; const ok = copy(this.ssf, this.shf, N); into(this.shf, N, this.SM); if (!ok) still(q.L); movers(this.SM, L); this.smOk = 1; } } this.stats.sun = this.stats.tris; }
    // the fixed lamp you are nearest to throws sharp shadows. It changes hands only while its shadow is faded out, and the light itself never changes, only how dark its shadow is
    { const K = Lamps.near(cam.eye), pick2 = K.find(o => Lamps.d[2051 + o[1] * 4] > .5 && Lamps.d[2048 + o[1] * 4] + Lamps.d[2049 + o[1] * 4] > .4), v = i => { const o = K.find(o => o[1] === i); return o ? 1 - o[0] / 17 : 0; }, bi = pick2 ? pick2[1] : -1, q = this.sq ||= { i: -1, f: 0 }, dl = Math.min(.05, Math.max(0, this.time - (this.lt || 0))); this.lt = this.time; const sw = q.i < 0 || bi !== q.i && v(bi) > v(q.i) + .07; if (this.q.lampsh === false) { q.i = -1; q.f = 0; } else if (sw && q.f <= 0) { q.i = bi; q.nw = 1; } q.f = clamp(q.f + (sw && q.i >= 0 && bi !== q.i ? -dl : dl) * 2.2, 0, 1); this.li = [q.i, q.i < 0 ? 0 : smooth(0, .22, v(q.i)) * smooth(0, 1, q.f)];
      if (q.i >= 0 && this.li[1] > 0 && (q.nw || !half || !(this.sf & 1))) { const o = q.i * 4, x = Lamps.d[o], y = Lamps.d[o + 1] - .25, z = Lamps.d[o + 2]; this.bind(9, gl.TEXTURE_2D, null); if (q.nw) { M.mul(this.SL, M.persp(M.id(), 2.35, 1, .30, 26), M.inv(M.id(), M.trs(M.id(), x, y, z, 0, -Math.PI / 2, 0))); into(this.slsf, 1024, this.SL); gl.clear(gl.DEPTH_BUFFER_BIT); q.L = (this.chunks || []).filter(k => k.fine !== 1 && k.lo[0] < x + 12 && k.hi[0] > x - 12 && k.lo[2] < z + 12 && k.hi[2] > z - 12 && this.vis(k, this.SL)); for (const k of q.L) this.el(k.low || k); }
        const L = this.list.filter(d => !(d.o && d.o.noshadow) && hypot(d.m[12] - x, d.m[14] - z) < 12), g = sig(L); if (q.nw || g !== q.g) { q.g = g; q.nw = 0; const ok = copy(this.slsf, this.slf, 1024); into(this.slf, 1024, this.SL); if (!ok) still(q.L); movers(this.SL, L); } } this.bind(9, gl.TEXTURE_2D, this.sl); this.stats.lamp = this.stats.tris; }
    // the wet ground's mirror: the street drawn upside down at a third of the size
    this.rfu = [mir ? 1 : 0, gy, 1 / w, 1 / h]; Lamps.bind(this); if (mir) {
      const S2 = M.id(); S2[5] = -1; S2[13] = 2 * gy; const RV = M.mul(M.id(), this.VP, S2), ey = this.eye; gl.bindFramebuffer(gl.FRAMEBUFFER, this.rf); gl.viewport(0, 0, this.rw, this.rh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.frontFace(gl.CW); this.eye = [ey[0], 2 * gy - ey[1], ey[2]]; this.bind(8, gl.TEXTURE_2D, null); this.bind(0, gl.TEXTURE_2D, this.sh); this.bind(1, gl.TEXTURE_2D, this.sky); this.bind(2, gl.TEXTURE_2D, this.lm); this.bind(3, gl.TEXTURE_2D_ARRAY, this.ta); this.bind(4, gl.TEXTURE_2D, this.sign);
      p = this.use('rskin'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, RV); gl.uniform1f(p.u.uScale, 1); for (const [mesh, row, n] of runs(0, 3)) { gl.uniform1i(p.u.uRow, row); this.el(mesh, n); }
      p = this.use('rsolid'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, RV); this.objs(p, this.cull(this.list, RV, ey, PAD.on ? .035 : .012, PAD.on ? 16 : 26, 1), 1); gl.uniformMatrix4fv(p.u.uM, false, ID); gl.uniform4fv(p.u.uTint, Z4); gl.uniform1f(p.u.uScale, 1); for (const k of this.chunks || []) if (!k.fine && k.hi[1] > gy + .1 && hypot(k.cx - ey[0], k.cz - ey[2]) < 30 && See.has(k.si) && this.vis(k, RV)) this.el(k.low || k); gl.frontFace(gl.CCW); this.eye = ey;
    }
    // the scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mf); gl.viewport(0, 0, w, h); gl.clearColor(.01, .015, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.bind(0, gl.TEXTURE_2D, this.sh); this.bind(1, gl.TEXTURE_2D, this.sky); this.bind(2, gl.TEXTURE_2D, this.lm); this.bind(3, gl.TEXTURE_2D_ARRAY, this.ta); this.bind(4, gl.TEXTURE_2D, this.sign); this.bind(8, gl.TEXTURE_2D, mir ? this.rt : null);
    if (this.view.length) { gl.depthRange(0, .06); p = this.use('view'); this.common(p); const vp = M.mul(this.VVP, M.persp(M.id(), cam.vfov || .95, asp, .02, 10), this.V); gl.uniformMatrix4fv(p.u.uVP, false, vp); this.objs(p, this.view); gl.depthRange(.06, 1); }
    p = this.use('solid'); this.common(p); this.stats.mir = this.stats.tris; gl.uniformMatrix4fv(p.u.uVP, false, this.VP); this.objs(p, this.cull(this.list, this.VP, cam.eye, this.q.tiny || .0032, 0, 1)); gl.uniformMatrix4fv(p.u.uM, false, ID); gl.uniform4fv(p.u.uTint, Z4); gl.uniform1f(p.u.uScale, 1); const outd = SHELL.far(cam.eye), near = this.near ||= []; near.length = 0; if (this.pr.world) { p = this.use('world'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); gl.uniformMatrix4fv(p.u.uM, false, ID); } for (const k of this.chunks || []) if ((!k.fine ? hypot(Math.max(k.lo[0] - cam.eye[0], cam.eye[0] - k.hi[0], 0), Math.max(k.lo[2] - cam.eye[2], cam.eye[2] - k.hi[2], 0)) < (this.wide || 58) * (.6 + .4 * (this.q.far || 1)) : hypot(k.cx - cam.eye[0], k.cz - cam.eye[2]) < (k.fine === 1 ? 36 : k.fine === 3 ? 21 : 62) * (this.q.far || 1)) && See.has(k.si) && !(outd && k.fine && SHELL.hid(k, cam.eye)) && this.vis(k, this.VP)) near.push(k); for (const k of near) k.sd = (outd && SHELL.room(k) ? 7 : 0) + hypot(Math.max(k.lo[0] - cam.eye[0], cam.eye[0] - k.hi[0], 0), Math.max(k.lo[2] - cam.eye[2], cam.eye[2] - k.hi[2], 0)); near.sort((a, b) => a.sd - b.sd); for (const k of near) this.el(PAD.on ? PAD.part(k) : k.sd > ((this.q.far || 1) < .9 ? 11 : 15) ? k.low || k : k); // nearest first, so what they hide costs nothing
    // a teammate behind a wall still shows, as a flat shape in their colour
    { const mates = rows.filter(r => r[0].mate); if (mates.length) { gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); p = this.use('xskin'); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); for (const [mesh, row, n] of mates) { gl.uniform4fv(p.u.uCol, mesh.mate); gl.uniform1i(p.u.uRow, row); this.el(mesh.lod || mesh, n); } gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LESS); } }
    p = this.use('skin'); this.common(p); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); gl.uniform1f(p.u.uScale, 1); for (const [mesh, row, , n] of rows) if (n) { gl.uniform1i(p.u.uRow, row); this.el(mesh, n); }
    gl.depthFunc(gl.LEQUAL); gl.depthMask(false); p = this.use('sky'); this.common(p); const t = Math.tan(cam.fov / 2); gl.uniform3fv(p.u.uR, R); gl.uniform3fv(p.u.uU, U); gl.uniform3fv(p.u.uF, F); gl.uniform2f(p.u.uT, t * asp, t); gl.uniform2f(p.u.uFar, this.farA || 0, this.farL || 0); this.full();
    if (this.np) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); p = this.use('part'); gl.uniform4fv(p.u.uLMR, this.lmr); gl.uniform1f(p.u.uTime, this.time % 600); gl.uniformMatrix4fv(p.u.uVP, false, this.VP); gl.uniform3fv(p.u.uEye, cam.eye); gl.uniform3fv(p.u.uR, R); gl.uniform3fv(p.u.uU, U); gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pvb); if (!PAD.on) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pd.subarray(0, this.np * 12)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.np); gl.disable(gl.BLEND); }
    if (this.wet > .02 && this.rain) this.rain(cam, h);
    gl.depthRange(0, 1); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.mf); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.cf); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    const inv = (t, a) => { if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(t, a); }; let dep = !this.noAO && (this.q.ao !== false || this.q.air !== false); if (dep) { if (!this.aoOk) gl.getError(); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.df); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); if (!this.aoOk) { if (gl.getError()) { this.noAO = 1; dep = false; } this.aoOk = 1; } } inv(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    const ao = this.q.ao !== false && dep, n0 = .08, f0 = 260, t2 = Math.tan(cam.fov / 2), aow = w >> 1, aoh = h >> 1, bw = w >> 2, bh = h >> 2; if (ao) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.of); gl.viewport(0, 0, aow, aoh); p = this.use('ao'); this.bind(10, gl.TEXTURE_2D, this.dt); gl.uniform4f(p.u.uK, n0 * f0 / (f0 - n0), f0 / (f0 - n0), t2 * asp, t2); gl.uniform2f(p.u.uSz, w, h); this.full(); this.bind(10, gl.TEXTURE_2D, null); p = this.use('aob'); gl.uniform2f(p.u.uSz, aow, aoh); gl.bindFramebuffer(gl.FRAMEBUFFER, this.o2f); this.bind(6, gl.TEXTURE_2D, this.ot); this.full(); this.bind(6, gl.TEXTURE_2D, null); }
    const vol = dep && this.q.air !== false && this.airPass ? this.airPass(cam, w, h, bw, bh, R, U, F, asp, t2) : 0;
    if (this.q.bloom) { gl.viewport(0, 0, bw, bh); const B = (n, f, tx, x, y) => { const p = this.use(n); gl.bindFramebuffer(gl.FRAMEBUFFER, f); this.bind(6, gl.TEXTURE_2D, tx); gl.uniform2f(p.u.uPx, x, y); gl.uniform2f(p.u.uQ, qx, qy); this.full(); }; B('down', this.f0, this.ct, 1 / aw, 1 / ah); for (const k of [1, 2]) { B('blur', this.f1, this.b0, k / this.bw, 0); B('blur', this.f0, this.b1, 0, k / this.bh); } gl.viewport(0, 0, w >> 4, h >> 4); B('blur', this.w1f, this.b0, 2 / this.bw, 0); B('blur', this.w0f, this.w1, 0, 1 / (this.h >> 4)); B('blur', this.w1f, this.w0, 2 / (this.w >> 4), 0); B('blur', this.w0f, this.w1, 0, 2 / (this.h >> 4)); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.out); gl.viewport(0, 0, W, H); p = this.use('comp'); this.bind(6, gl.TEXTURE_2D, this.ct); this.bind(7, gl.TEXTURE_2D, this.b0); this.bind(13, gl.TEXTURE_2D, this.w0); this.bind(8, gl.TEXTURE_2D, vol ? this.vt : null); this.bind(11, gl.TEXTURE_2D, ao ? this.o2 : null); gl.uniform1f(p.u.uAO, ao ? 1 : 0); gl.uniform1f(p.u.uVo, vol ? 1 : 0); gl.uniform2f(p.u.uQ, qx, qy); gl.uniform2f(p.u.uPx, 1 / aw, 1 / ah); gl.uniform4f(p.u.uFx, this.post.hurt, this.post.warp, this.post.grey, 0); gl.uniform4fv(p.u.uFl, this.post.flash); gl.uniform1f(p.u.uTime, this.time % 100); this.full(); this.bind(8, gl.TEXTURE_2D, null);
    this.bind(6, gl.TEXTURE_2D, null); this.bind(7, gl.TEXTURE_2D, null); this.bind(13, gl.TEXTURE_2D, null); this.bind(11, gl.TEXTURE_2D, null);
  }
}
const Z4 = new Float32Array(4), ID = M.id(), CUBE = new Float32Array([1e-4, 0, 0, 0, 0, 1e-4, 0, 0, 0, 0, 1e-4, 0, 0, 0, 0, 1]);
// How bright the lamps out on the street are, 0 (out) to 1 (full): Street.off while the power is off, Street.on once it is back. Covers the poles, what they throw on walls and ground, their haze and their bulbs. Rooms, machines and fires keep their own light
const Street = { off: 1, on: 1, k: 1, tick(pw) { this.k = clamp(lerp(this.off, this.on, clamp(pw, 0, 1)), 0, 1); },
  is(q) { if (q.tmp || q.cone !== 1) return 0; const k = World.ci(q.x, q.z); return k < 0 || !(World.roof[k] && World.cl[k] < 50 && q.y < World.cl[k] + .2) ? 1 : 0; } };
// Fixed lamps. Each has a small map of what it can see (one for the ground, one for the walkways), worked out once, and every 2 m square keeps a list of the lamps that reach it.
const Lamps = {
  N: 511, T: 48, d: new Float32Array(512 * 8), n: 0, id: new Map(), free: [], tmp: new Map(), cells: [], up: null, key: 0,
  // the way from a lamp to a point: walls, floors overhead and roofs stop it
  clear(ax, ay, az, bx, by, bz) {
    const W = World, dx = bx - ax, dy = by - ay, dz = bz - az, l = hypot(dx, dy, dz), n = Math.ceil(l / .34); let Y0 = ay; for (let i = 1; i < n; i++) { const t = i / n, s = t * l; const X = ax + dx * t, Y = ay + dy * t, Z = az + dz * t, k = W.ci(X, Z); if (k < 0) { Y0 = Y; continue; } if (s > .5) { if (W.deck[k] && (Y0 - W.dh[k] + .1) * (Y - W.dh[k] + .1) < 0) return 0; if (W.roof[k] && (Y0 - W.cl[k] - .1) * (Y - W.cl[k] - .1) < 0) return 0; if (W.area[k] < 0 && s > .7 && l - s > .5 && (Y < W.H(X, Z) + 2.7 || (W.top && Y < W.top[k]))) return 0; } Y0 = Y; } return 1;
  },
  add(q) { // returns this lamp's number, measuring it the first time
    if (q.str === undefined) q.str = Street.is(q); const key = q.x.toFixed(2) + ',' + q.y.toFixed(2) + ',' + q.z.toFixed(2) + ',' + q.r; let i = this.id.get(key); if (i !== undefined) return q.li = i; if (q.tmp && this.free.length) i = q.li = this.free.pop(); else { if (this.n >= this.N) return q.li = -1; i = q.li = this.n++; } this.id.set(key, i); this.d.set([q.x, q.y, q.z, q.r], i * 4); this.d[2051 + i * 4] = q.cone; const W = World, T = this.T, A = new Uint8Array(T * T * 4), V = [new Float32Array(T * T), new Float32Array(T * T)];
    const rows = (a, b) => { for (let j = a; j < b; j++) for (let e = 0; e < T; e++) { const x = q.x + ((e + .5 - 2) / 44 - .5) * 2 * q.r, z = q.z + ((j + .5 - 2) / 44 - .5) * 2 * q.r, o = j * T + e; if (hypot(x - q.x, z - q.z) > q.r * 1.08) { V[0][o] = V[1][o] = -1; continue; } const k = W.ci(x, z), out = k < 0, wall = !out && W.area[k] < 0, h = out ? 0 : wall ? W.H0(x, z) : W.H(x, z), up = Math.max(HI, wall ? Math.max(W.top ? W.top[k] : 0, h + 2.4) : W.deck[k] ? q.y > W.dh[k] ? W.dh[k] : HI : h); V[0][o] = wall ? -1 : (this.clear(q.x, q.y, q.z, x, h + .5, z) + this.clear(q.x, q.y, q.z, x, h + 2, z)) / 2; V[1][o] = wall && up > q.y + 1 ? -1 : (this.clear(q.x, q.y, q.z, x, up + .4, z) + this.clear(q.x, q.y, q.z, x, up + 2, z)) / 2; } };
    const fin = () => {
    for (let c = 0; c < 2; c++) { let v = V[c]; for (let it = 0; it < 3; it++) { const u = v.slice(); for (let j = 0; j < T; j++) for (let e = 0; e < T; e++) { const o = j * T + e; if (v[o] >= 0) continue; let s = 0, w = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = e + a, n = j + b; if (m < 0 || n < 0 || m >= T || n >= T || v[n * T + m] < 0) continue; s += v[n * T + m]; w++; } if (w) u[o] = s / w; } v = u; } // walls take what falls on the ground beside them; then the edges are softened
      for (let j = 0; j < T; j++) for (let e = 0; e < T; e++) { let s = 0, w = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const m = clamp(e + a, 0, T - 1), n = clamp(j + b, 0, T - 1), g = (a ? 1 : 2) * (b ? 1 : 2); s += Math.max(0, v[n * T + m]) * g; w += g; } A[(j * T + e) * 4 + c] = s / w * 255; } }
    this.tile = this.tile || []; this.tile[i] = A; this.cells[i] = null; (this.up ||= []).push(i); this.key = -1; q.busy = 0; return i; };
    if (q.tmp) { q.busy = 1; let j = 0; this.job = () => { rows(j, j + 4); if ((j += 4) >= T) { fin(); this.job = null; } }; return i; } rows(0, T); return fin();
  },
  // colours as they are now (power, flicker, the enforcer), and new lists when the set of lamps changes
  frame(R, t) {
    const gl = R.gl, L = World.lamps, d = this.d; Street.tick(typeof DK !== 'undefined' && DK.up >= 0 ? DK.up : 1); if (!this.ta) { this.td = R.tex(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 512, 2, 0, gl.RGBA, gl.FLOAT, null); this.ta = R.tex(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 768, 1536, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.ti = R.tex(gl.TEXTURE_2D, gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 256, 74, 0, gl.RGBA, gl.FLOAT, null); }
    let key = L.length; for (const q of L) { if (q.li === undefined) this.add(q); key = (key * 31 + q.li + 7) % 1e9; } for (const q of this.tmp.values()) if (q.li >= 0 && q.on) key = (key * 31 + q.li + 7) % 1e9;
    if (this.up) { gl.bindTexture(gl.TEXTURE_2D, this.ta); for (const i of this.up) gl.texSubImage2D(gl.TEXTURE_2D, 0, (i & 15) * 48, (i >> 4) * 48, 48, 48, gl.RGBA, gl.UNSIGNED_BYTE, this.tile[i]); this.up = null; }
    const dim = R.dimv ?? 1; d.fill(0, 2048); for (const q of L) { if (q.li < 0) continue; let f = dim * (q.str ? Street.k : 1) * (q.blink ? .04 + .96 * smooth(.1, .3, Math.sin(t * 2.2)) : 1) * (q.fl ? .82 + .18 * Math.sin(t * 13 + q.x) * Math.sin(t * 7.3 + q.z) : 1); if (q.fail) { const a = Math.floor(t * .23 + q.x), h = hash2(a, q.z * 7 | 0, 5), u = (t * .23 + q.x) % 1; if (h < .45 && u < .34) f *= hash2(Math.floor(t * 17), q.x * 9 | 0, 6) < .5 ? .10 : .9; } const o = 2048 + q.li * 4; d[o] += q.c[0] * f; d[o + 1] += q.c[1] * f; d[o + 2] += q.c[2] * f; d[o + 3] = q.cone; } for (const q of this.tmp.values()) if (q.li >= 0 && q.on) { const o = 2048 + q.li * 4, f = dim * q.f; d[o] += q.c[0] * f; d[o + 1] += q.c[1] * f; d[o + 2] += q.c[2] * f; d[o + 3] = 0; }
    gl.bindTexture(gl.TEXTURE_2D, this.td); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 2, gl.RGBA, gl.FLOAT, d);
    if (key !== this.key) { this.key = key; this.lists(gl, L); }
  },
  // which squares a lamp reaches and how strongly, once for each lamp
  reach(q) { const A = this.tile[q.li], C = [], T = this.T, x0 = q.x - OX + 16, z0 = q.z - OZ + 16, w = Math.ceil(1.6 / (2 * q.r) * 44) + 1; for (let j = Math.max(0, (z0 - q.r) / 2 | 0); j <= Math.min(73, (z0 + q.r) / 2 | 0); j++) for (let i = Math.max(0, (x0 - q.r) / 2 | 0); i <= Math.min(63, (x0 + q.r) / 2 | 0); i++) { const nx = clamp(x0, i * 2, i * 2 + 2), nz = clamp(z0, j * 2, j * 2 + 2), d = hypot(nx - x0, nz - z0); if (d >= q.r) continue; let v = 0; const tx = (i * 2 + 1 - x0) / (2 * q.r) * 44 + 24, tz = (j * 2 + 1 - z0) / (2 * q.r) * 44 + 24; for (let b = -w; b <= w; b++) for (let a = -w; a <= w; a++) { const o = (clamp(tz + b | 0, 0, T - 1) * T + clamp(tx + a | 0, 0, T - 1)) * 4; v = Math.max(v, A[o], A[o + 1]); } if (v < 6) continue; const u = 1 - d * d / (q.r * q.r); C.push(j * 64 + i, v * u * u / (2.1 + d * d)); } return C; },
  lists(gl, L) { const I = this.I ||= new Float32Array(256 * 74 * 4), S = this.S ||= Array.from({ length: 64 * 74 }, () => []); I.fill(511); for (const l of S) l.length = 0; let over = 0, most = 0; const seen = new Set(); for (const q of [...L, ...this.tmp.values()]) { if (!(q.li >= 0) || q.tmp && !q.on || seen.has(q.li)) continue; seen.add(q.li); const C = this.cells[q.li] ||= this.reach(q), P = Math.max(q.c[0] + q.c[1] + q.c[2], .5); for (let i = 0; i < C.length; i += 2) S[C[i]].push([P * C[i + 1], q.li]); }
    S.forEach((l, k) => { if (l.length > most) most = l.length; if (l.length > 16) { over++; l.sort((a, b) => b[0] - a[0]); l.length = 16; } for (let e = 0; e < l.length; e++) I[((k / 64 | 0) * 256 + k % 64 + (e >> 2) * 64) * 4 + (e & 3)] = l[e][1]; }); this.most = most; this.over = over; gl.bindTexture(gl.TEXTURE_2D, this.ti); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 256, 74, 0, gl.RGBA, gl.FLOAT, I); },
  // Machines, locks and signs ask for their light again every frame, as if it could move. One that has stayed put for half a second gets a place in the table like any other lamp, so it stays lit on every side however many lights are about
  settle(R, dt) {
    const T = this.tmp, M = this.wait ||= new Map(), now = R.time; let made = this.job ? 1 : 0; if (this.job) this.job(); for (const q of T.values()) q.hit = 0; const L = R.lights; let n = 0; for (const l of L) { const k = (l[0] * 50 | 0) + ',' + (l[1] * 50 | 0) + ',' + (l[2] * 50 | 0) + ',' + l[3]; let q = T.get(k); if (!q) { let w = M.get(k); if (!w || now - w.t > .25) M.set(k, w = { t: now, a: now }); w.t = now; if (now - w.a > .5 && !made && l[1] > -20) { made = 1; M.delete(k); if (T.size > 70) { let o = null, ok = null; for (const [e, v] of T) if (!v.on && !v.busy && (!o || v.t < o.t)) { o = v; ok = e; } if (o) { T.delete(ok); if (o.own) { this.id.forEach((v, e) => { if (v === o.li) this.id.delete(e); }); this.free.push(o.li); } } } if (T.size <= 70) { q = { x: l[0], y: l[1], z: l[2], r: l[3], c: [0, 0, 0], cone: 0, tmp: 1, f: 0, on: 1, t: now }; const n0 = this.n, n1 = this.free.length; this.add(q); q.own = this.n !== n0 || this.free.length !== n1; if (q.li >= 0) T.set(k, q); else q = null; } } }
      if (q && q.busy) { q.t = now; q.on = 0; L[n++] = l; } else if (q) { q.hit = 1; q.t = now; q.on = 1; q.c[0] = l[4]; q.c[1] = l[5]; q.c[2] = l[6]; if (q.f < 1) { q.f = Math.min(1, q.f + dt * 3); if (q.f < 1) { const g = 1 - q.f; l[4] *= g; l[5] *= g; l[6] *= g; L[n++] = l; } } } else L[n++] = l; } L.length = n;
    for (const q of T.values()) if (!q.hit && q.on) { q.f = Math.max(0, q.f - dt * 5); if (q.f <= 0 && now - q.t > 1.5) q.on = 0; } if (M.size > 300) M.clear();
  },
  bind(R) { const g = R.gl; R.bind(12, g.TEXTURE_2D, this.td); R.bind(13, g.TEXTURE_2D, this.ta); R.bind(14, g.TEXTURE_2D, this.ti); },
  near(e) { const K = this.K ||= []; if (this.kt === e[0] + e[2] * 1e3 && this.kk === this.key) return K; this.kt = e[0] + e[2] * 1e3; this.kk = this.key; K.length = 0; const PL = this.KP ||= []; for (const q of World.lamps) if (q.li >= 0) { const o = PL[K.length] ||= [0, 0]; o[0] = hypot(q.x - e[0], (q.y - e[1]) * .7, q.z - e[2]); o[1] = q.li; K.push(o); } K.sort((a, b) => a[0] - b[0]); return K; },
};
