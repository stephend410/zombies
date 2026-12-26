// Every surface in the game is painted here from noise on the graphics chip at load time. RGBA = normal x, normal y, brightness, wear mask.
const TEXN = 16, TEXGEN = `in vec2 uv; out vec4 o; uniform float uE;
float hs(ivec2 p,int s){ uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(s)*1274126177u; h=(h^(h>>13))*1274126177u; return float((h^(h>>16))>>8)/16777216.; }
float vn(vec2 p,float P,int s){ vec2 f=floor(p),u=p-f; u=u*u*u*(u*(u*6.-15.)+10.); ivec2 a=ivec2(mod(f,P)),b=ivec2(mod(f+1.,P)); return mix(mix(hs(a,s),hs(ivec2(b.x,a.y),s),u.x),mix(hs(ivec2(a.x,b.y),s),hs(b,s),u.x),u.y); }
float fb(vec2 p,vec2 P,int s,int n){ float v=0.,a=.5,t=0.; for(int i=0;i<n;i++){ vec2 f=floor(p),u=p-f; u=u*u*(3.-2.*u); ivec2 A=ivec2(mod(f,P)),B=ivec2(mod(f+1.,P)); v+=a*mix(mix(hs(A,s+i),hs(ivec2(B.x,A.y),s+i),u.x),mix(hs(ivec2(A.x,B.y),s+i),hs(B,s+i),u.x),u.y); t+=a; a*=.5; p=p*2.; P*=2.; } return v/t; }
float f(vec2 q,float P,int s,int n){ return fb(q*P,vec2(P),s,n); }
// cell noise: distance to the nearest edge between stones, and which stone
vec3 cell(vec2 p,float P,int s){ vec2 i=floor(p),g=p-i; float a=9.,b=9.,id=0.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 c=vec2(x,y); ivec2 k=ivec2(mod(i+c,P)); vec2 r=c+vec2(hs(k,s),hs(k,s+1))-g; float d=dot(r,r); if(d<a){ b=a; a=d; id=hs(k,s+2); } else if(d<b) b=d; } return vec3(sqrt(b)-sqrt(a),id,sqrt(a)); }
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
float crack(vec2 q,float P,int s,float w){ vec2 k=q+(vec2(f(q,8.,s+20,4),f(q,8.,s+30,4))-.5)*.09; float c=cell(k*P,P,s).x; return (1.-ss(0.,w,c))*ss(.42,.62,f(q,3.,s+40,3)); }
vec3 F(vec2 q){ float u=q.x,v=q.y;
#if LAYER==0
 float n=f(q,12.,1,5); return vec3(n,.80+n*.4,0.); 
#endif
#if LAYER==1
 vec2 k=q+(vec2(f(q,6.,3,3),f(q,6.,7,3))-.5)*.022; float R=14.,b=k.y*R,r=floor(b); b-=r; float rr=mod(r,R),x=k.x*9.+mod(rr,2.)*.5+hs(ivec2(int(rr),1),3)*.3,i=floor(x),a=x-i; float id=hs(ivec2(int(mod(i,9.)),int(rr)),5),dx=min(a,1.-a)*1.55,dy=min(b,1.-b),e=length(max(vec2(.20)-vec2(dx,dy),0.)); e=ss(.205,.06,e); float g=f(q,64.,9,4),big=f(q,16.,13,5),pit=ss(.66,.8,f(q,90.,15,2)); float tilt=(a-.5)*(id-.5)*.5+(b-.5)*(fract(id*7.)-.5)*.5; return vec3(e*.75+g*.16*e+big*.16+id*.12+tilt*e-pit*.10,(.50+id*.55+(g-.5)*.45+(big-.5)*.4)*(.26+.74*e)*(1.-pit*.2),1.-e); 
#endif
#if LAYER==2
 float P=6.,k=floor(v*P),t=v*P-k,oo=hs(ivec2(0,int(k)),6),gap=1.-ss(0.,.05,min(t,1.-t)); vec2 gq=vec2((u+oo)*4.,v*72.); gq.y+=fb(vec2(u*6.,v*12.),vec2(6.,12.),33,3)*3.; float g=fb(gq,vec2(4.,72.),31+int(k),4),fi=fb(vec2(u*8.,v*300.),vec2(8.,300.),35,2),d=f(q,5.,37,5),cr=ss(.70,.76,fb(vec2(u*5.,v*96.),vec2(5.,96.),39,2)); return vec3(g*.45+fi*.12-gap-cr*.4,(.60+oo*.35+(g-.5)*.75+(fi-.5)*.25-gap*.5+(d-.5)*.5)*(1.-cr*.6),max(gap,ss(.55,.75,d))); 
#endif
#if LAYER==3
 float r=sin(u*6.2831853*12.),n=f(q,6.,41,6),d=fb(vec2(u*24.,v*3.),vec2(24.,3.),45,5),g=f(q,64.,47,4),w=ss(.40,.62,n*.60+d*.42); return vec3(r*.24+n*.08+g*.12*w,.82+r*.12+(n-.5)*.4+(g-.5)*.4*w-w*.1,w); 
#endif
#if LAYER==4
 float n=f(q,5.,51,7),g=f(q,56.,57,4),d=fb(vec2(u*32.,v*3.),vec2(32.,3.),59,4),r=ss(.42,.60,n*.72+d*.28),fl=ss(.62,.7,f(q,22.,63,4))*r; return vec3(n*.25+g*.4*r-fl*.35,.86+(g-.5)*.7*r+(d-.5)*.3-fl*.25,r); 
#endif
#if LAYER==5
 float R=12.,k=floor(v*R),x=u*6.+mod(k,2.)*.5,i=floor(x),a=x-i,b=v*R-k; vec2 wo=(vec2(f(q,24.,60,3),f(q,24.,62,3))-.5)*.10; float m=min(ss(.015,.055,min(a,1.-a)+wo.x*.3),ss(.045,.13,min(b,1.-b)+wo.y*.5)),id=hs(ivec2(int(mod(i,6.)),int(k)),7),g=f(q,64.,61,4),d=f(q,5.,65,5),ch=ss(.60,.72,f(q,20.,67,4)),mo=f(q,120.,69,2); return vec3(m*(.6-ch*.45)+g*.30+(id-.5)*.12+(1.-m)*mo*.15,(.46+id*.55+(g-.5)*.6)*(.55+m*.45)*(.6+d*.8),1.-m); 
#endif
#if LAYER==6
 float w=sin(u*6.2831853*160.)*sin(v*6.2831853*160.),n=f(q,6.,71,5),st=f(q,4.,77,5),fo=1.-abs(fb(vec2(u*4.+v*2.,v*7.),vec2(4.,7.),73,3)-.5)*2.; fo=pow(fo,3.); float pil=f(q,80.,79,2); return vec3(w*.012+n*.4+fo*1.1+pil*.12,.60+n*.45+w*.03+fo*.22+(pil-.5)*.2,ss(.45,.65,st)); 
#endif
#if LAYER==7
 float a=abs(f(q,6.,81,5)-.5)*2.,g=f(q,32.,85,4); return vec3(a*.9+g*.5,.62+a*.5+(g-.5)*.6,a); 
#endif
#if LAYER==8
 vec2 k=q+(vec2(f(q,4.,93,4),f(q,4.,94,4))-.5)*.16; float n=f(k,4.,91,7),s=fb(vec2(u*26.+(f(q,6.,97,3)-.5)*1.6,v*2.),vec2(26.,2.),95,5); return vec3(n*.5,.15+s*.9,n); 
#endif
#if LAYER==9
 float n=f(q,8.,101,6),g=f(q,56.,105,4),vz=abs(f(q+(f(q,6.,111,3)-.5)*.05,7.,109,5)-.5),ve=1.-ss(0.,.022,vz),so=ss(.60,.70,f(q,9.,113,5)),po=ss(.62,.8,f(q,110.,115,2)),wr=1.-ss(0.,.05,abs(fb(vec2(u*5.,v*18.),vec2(5.,18.),117,3)-.5)); return vec3(n*.5+g*.35+ve*.22-so*.55-po*.16-wr*.18,.74+(n-.5)*.7+(g-.5)*.4-ve*.24-po*.12-wr*.12,so); 
#endif
#if LAYER==10
 float n=f(q,5.,121,7),tr=fb(vec2(u*5.+v*3.,v*9.-u*3.),vec2(1024.),123,4),g=f(q,90.,125,3),c=max(crack(q,5.,127,.020),crack(q+.37,9.,137,.016)*.6),pit=ss(.70,.76,f(q,44.,131,2)); return vec3(n*.42+g*.10-c*.7-pit*.30,.70+(n-.5)*.55+(g-.5)*.22-c*.42-pit*.22,max(c,pit*.6)); 
#endif
#if LAYER==11
 float g=f(q,80.,141,3),n=f(q,6.,145,5); vec2 r=vec2(u*3.+v*5.,v*60.-u*7.); float sc=pow(1.-abs(fb(vec2(u*7.+v*31.,v*43.-u*11.),vec2(4096.),149,2)-.5)*2.,34.); return vec3(g*.30+sc*.15,.78+(g-.5)*.35+(n-.5)*.4+sc*.30,ss(.55,.75,n)); 
#endif
#if LAYER==12
 float g=f(q,48.,161,5),k=cell(q*40.,40.,163).z,n=f(q,9.,165,4); return vec3(g*.55-ss(.35,.1,k)*.22,.72+(g-.5)*.75+(n-.5)*.3-ss(.30,.1,k)*.22,ss(.35,.1,k)); 
#endif
#if LAYER==13
 float n=f(q,5.,171,7),g=f(q,100.,173,3),c=max(crack(q,4.,175,.022),crack(q+.21,8.,185,.012)*.7),ag=cell(q*70.,70.,177).z,pat=ss(.56,.60,f(q,3.,179,5)); return vec3(n*.30+g*.20-c*.8+ss(.5,.1,ag)*.14+pat*.12,.66+(n-.5)*.6+(g-.5)*.4-c*.45+ss(.45,.1,ag)*.16-pat*.10,c); 
#endif
#if LAYER==14
 vec3 c=cell(q*vec2(26.),26.,191); float n=f(q,12.,193,5),e=ss(.0,.12,c.x); return vec3(e*.5+n*.4,(.6+c.y*.4)*(.55+e*.45)+(n-.5)*.3,1.-e); 
#endif
#if LAYER==15
 float n=f(q,6.,195,6); return vec3(n,.7+n*.4,n);
#endif
 }
void main(){ vec3 c=F(uv); float x=F(uv+vec2(uE,0.)).x-c.x,y=F(uv+vec2(0.,uE)).x-c.x; float st[16]=float[16](4.,10.,8.,11.,9.,10.,6.,11.,3.,9.,8.,4.,7.,9.,8.,4.); vec3 n=normalize(vec3(-x*st[LAYER]*3.2,-y*st[LAYER]*3.2,1.)); o=vec4(n.xy*.5+.5,clamp(c.y*.5,0.,1.),clamp(c.z,0.,1.)); }`;
function makeTextures(size) { return { size: globalThis.TEXSIZE || size, layers: TEXN }; }
