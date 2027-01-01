// Things seen from close by. Joints between stones and bricks go in, broken plaster stands proud of the brick behind it and throws a small shadow, and there is grain down to the millimetre.
const RMT = {
  FN: `vec2 gU=vec2(0.),gV=vec2(0.),po=vec2(0.); float lp=0.; 
#ifdef TG2
vec4 TG(vec2 u,float l,float s){ return textureGrad(uTex,vec3(u,l),gU*s,gV*s); }
#else
float gL=0.; vec4 TG(vec2 u,float l,float s){ return textureLod(uTex,vec3(u,l),gL+log2(s)); }
#endif
`,
  // red ground under a hard sun: loose stones with their own small shadows, fine ripples, grains that catch the light, and a deep rust red instead of orange paint
  RED: `vec4 peb(vec2 p,float s,float keep,vec2 su){ vec2 g=p/s,i=floor(g),f=g-i; vec4 o=vec4(0.); float h=r1(i+s*3.); if(h>keep) return o; float r=.08+.22*r1(i+4.4)*r1(i+8.2); vec2 c=vec2(.34)+.32*vec2(r1(i+1.7),r1(i+6.3)),d=f-c; float a0=h*41.,an=mod(atan(d.y,d.x)+a0,6.2832)/1.0472,k=floor(an),v=(fract(an)-.5)*1.0472,kr=r1(i+vec2(k*3.1,9.)); float w=r*(.66+.42*kr)/cos(v),l=length(d),e=smoothstep(w,w*.86,l),q=(k+.5)*1.0472-a0; vec2 fc=vec2(cos(q),sin(q)); float tp=smoothstep(w*(.30+.3*kr),w*(.36+.3*kr),l);
 o.xy=mix((vec2(r1(i+2.2),r1(i+3.9))-.5)*.7,fc*(.9+.9*kr),tp)*e; vec2 ds=d-su*r*1.05; o.z=smoothstep(w*1.25,w*.7,length(ds))*(1.-e)*step(0.,dot(d,su)); o.w=e; return o; }
`,
  red(f) { const S = (a, b, n) => { f = RL.sub(f, a, b, n); };
    S('void rego(', this.RED + 'void rego(', 'stones fn');
    const old = 'N=normalize(N+vec3(-t.x,0.,-t.y)*.72); ro=.96; '; f = f.replace(old + 'alb*=vec3(1.05,.80,.66); }', old + '}'); // (2.1 has a tint of its own there)
    S(old + '}', `{ float lu=dot(alb,vec3(.3,.59,.11)); alb=mix(vec3(lu),alb,.86)*vec3(.80,.60,.62); vec4 fg=texture(uTex,vec3(q*.0061+.2,8.)); alb*=mix(vec3(.62,.56,.58),vec3(1.22,1.24,1.20),smoothstep(.25,.75,fg.w*.7+g4.z*.35));
 vec2 su=-normalize(uSun.xz); float k1=1.-smoothstep(9.,20.,dd),k2=1.-smoothstep(3.,8.,dd),kr=1.-smoothstep(5.,14.,dd); float p2=dot(q,w)*27.+(g2.x-.5)*7.; t+=w*cos(p2)*.16*kr*sand; alb*=1.+sin(p2)*.05*kr*sand;
 if(k2>0.){ vec4 g6=texture(uTex,vec3(q*6.3,12.)); alb*=mix(1.,.55+g6.z*1.1,k2); t+=(g6.xy-.5)*.9*k2; } }
 N=normalize(N+vec3(-t.x,0.,-t.y)*.86); { float sd=dot(N,uSun.xyz),fl=sd<.20?.20*exp((sd-.20)*3.2):sd; N=normalize(N+uSun.xyz*(fl-sd)); } ro=.93; }`, 'red ground'); return f; },
  // your own arms: skin with pores, hair, veins and a little shine instead of one smooth colour
  arm(f) { const S = (a, b, n) => { f = RL.sub(f, a, b, n); };
    S(/alb\*=mix\(vec3\(1\.05,\.95,\.93\),vec3\(\.97,1\.02,1\.02\),smoothstep\(\.3,\.7,s3\.w\)\); ro=\.82\+s2\.z\*\.10; \}/, `{ float lu=dot(alb,vec3(.3,.59,.11)); alb=mix(vec3(lu),alb,.74)*vec3(.98,.95,.93); vec4 b1=T(uv*2.3+.2,8.),b2=T(uv*4.9+.7,8.); alb*=mix(vec3(1.10,.90,.86),vec3(.95,1.02,1.03),smoothstep(.30,.68,b1.w))*mix(.86,1.10,smoothstep(.25,.70,b2.z)); float vn=abs(b1.z-.36+(b2.w-.5)*.05),ve=smoothstep(.030,.004,vn)*smoothstep(.40,.62,b2.w); alb=mix(alb,alb*vec3(.80,.90,.98),ve*.26); vec2 hv=vec2(uv.x*150.+uv.y*34.,uv.y*21.); vec2 hi=floor(hv); float hr=hh(hi),hs=smoothstep(.16,.02,abs(fract(hv.x)-.5-(fract(hv.y)-.5)*(hr-.5)*.7))*smoothstep(.5,.2,abs(fract(hv.y)-.5))*step(.72,hr)*smoothstep(.9,.35,fwidth(hv.x)); alb=mix(alb,alb*.42,hs*.75); b=(s1.xy-.5)*.34+(s2.xy-.5)*.26+(b2.xy-.5)*.20; b.y-=ve*.03; alb*=mix(.80,1.08,s1.z); ro=.56+s2.z*.16; } }`, 'skin');
    return f; },
  // the dead: no blood left in the skin, purple where it settled, dark veins, pores and wrinkles up close, and what is open is wet
  dead(f) { return RL.sub(f, 'b*=mix(.42,.95,raw); }', `b*=mix(.42,.95,raw); { float ds=length(uEye-vW),nr=smoothstep(${RL.sw.dead > 1 ? '9.,2.5' : '6.,2.5'},ds),kp=1.-raw; float lu=dot(alb,vec3(.3,.59,.11)); vec3 pl=mix(vec3(lu),alb,.52)*vec3(.93,1.,.93); pl=mix(pl,pl*vec3(.66,.50,.68),smoothstep(.40,.66,t2.w*.62+t.w*.34)*.75); pl=mix(pl,pl*vec3(.80,.88,.62),smoothstep(.46,.72,t2.z)*.45);
 if(nr>0.){ vec4 f1=T(vO.xy*4.3+vO.z*2.1,8.),f2=T(vO.xy*11.+vO.z*8.,6.); float vn=abs(f1.z-.37+(t2.w-.5)*.12),ve=smoothstep(.034,.004,vn)*smoothstep(.38,.58,f1.w); pl=mix(pl,pl*vec3(.42,.40,.52),ve*nr*.62*(1.-eg)); pl*=mix(1.,.66+f2.z*.86,nr*.75); b+=(f2.xy-.5)*nr*.55*kp; b.y-=ve*nr*.10*kp; ro=mix(ro,mix(.64,.86,f2.z),nr*.8*kp); }
 alb=mix(pl,alb*(.85+t.z*.6),raw); ro=mix(ro,.17+t.z*.22,raw*.85); b*=1.+raw*.5; } }`, 'the dead'); },
  surf(f) {
    if (/#define VIEW/.test(f)) return this.arm(f);
    if (f.includes('void rego(') && !/#define VIEW/.test(f)) f = this.red(f);
    if (/#define SKIN/.test(f) && !/#define REFL/.test(f)) return this.dead(f);
    if (/#define VIEW/.test(f) || /#define REFL/.test(f)) return f; const S = (a, b, n) => { f = RL.sub(f, a, b, n); };
    const J = RL.sw.joints, G = RL.sw.grain; S('void main(){', (RL.sw.plaster > 1 ? '\n#define TG2\n' : '') + this.FN + '\nvoid main(){', 'mat fn');
    if (f.includes('step(.972,h)*smoothstep(.42,.05')) S('*tw*smoothstep(11.,3.,dd)*.55*(.25+.75*max(dot(N,uSun),0.));', '*tw*smoothstep(11.,3.,dd)*1.7*(.35+.65*max(dot(N,uSun),0.));', 'sparkle');
    S(' if(mt==9){ alb=texture(uSign,vUV).rgb;', ` gU=dFdx(uv); gV=dFdy(uv); float gM=max(length(gU),length(gV)); 
#ifndef TG2
 gL=log2(max(gM,1e-6)*float(textureSize(uTex,0).x))-.7;
#endif
 float dE=length(uEye-vW),pk=uM[3]==vec4(0.,0.,0.,1.)?${J > 1 ? 'smoothstep(8.5,5.,dE)' : 'smoothstep(6.5,3.5,dE)'}:0.,pn=1.; vec2 pv=vec2(0.); if(pk>0.){ vec3 V=(uEye-vW)/dE; if(n0.y>n0.x&&n0.y>n0.z){ pv=V.xz*vec2(1.,-1.); pn=abs(V.y); } else if(n0.x>n0.z){ pv=vec2(-V.z,V.y); pn=abs(V.x); } else { pv=V.xy; pn=abs(V.z); } pn=max(pn,.22); }
 float pz=0.; if(pk>0.&&(mt==1||mt==5||mt==13&&vN.y>.9*length(vN)&&!(abs(vUV.y*255.-79.5)<.8))&&abs(vUV.y*255.-78.)>.4){ float s=SC[mt]*uScale,l=mt==13?(normalize(vN).y>.9?13.:10.):float(LY[mt]); vec2 q=uv*s,st=-pv/pn*(mt==1?.030:mt==5?.011:.006)*pk*s; float z=0.; /* the depth is read from a softened copy, so a stone's edge bends instead of jumping: a jump there is a stair step on the screen */ ${J > 1 ? 'for(int i=0;i<3;i++){ z=mix(z,textureGrad(uTex,vec3(q+st*z,l),gU*s*5.+vec2(.006,0.),gV*s*5.+vec2(0.,.006)).w,.75); }' : 'float pl=log2((gM*s*5.+.006)*float(textureSize(uTex,0).x)); for(int i=0;i<2;i++) z=mix(z,textureLod(uTex,vec3(q+st*z,l),pl).w,.85);'} q+=st*z; uv=q/s; pz=clamp(z,0.,1.)*pk; }
 if(mt==9){ alb=texture(uSign,vUV).rgb;`, 'joints');
    if (!J) S(' if(mt==9){ alb=texture(uSign,vUV).rgb;', ' gU=dFdx(uv); gV=dFdy(uv);\n#ifndef TG2\n gL=log2(max(max(length(gU),length(gV)),1e-6)*float(textureSize(uTex,0).x))-.7;\n#endif\n float dE=length(uEye-vW),pk=0.,pn=1.,pz=0.; vec2 pv=vec2(0.); if(mt==9){ alb=texture(uSign,vUV).rgb;', 'no joints');
    S('ro=mix(ro,.12,wet); b*=mix(.52,.05,pd);', 'ro=mix(ro,.12,wet); b*=mix(.60,.05,pd); alb*=1.-.45*pz*(1.-pd);', 'joint shade');
    const q = f.match(/float e1=smoothstep\((\.\d+),(\.\d+),fk\),r1=smoothstep\((\.\d+),\.\d+,fk\)-e1,e2=smoothstep\((\.\d+),(\.\d+),fk\),r2=smoothstep\((\.\d+)/) || [0, '.628', '.650', '.604', '.664', '.680', '.646'], [, a1, b1, c1, a2, b2, c2] = q;
    S(/b\*=\.\d+; float fk=m1\.w\*\.60\+m2\.w\*\.34\+\(t\.z-\.35\)\*\.30;/, `b*=.42; float fk=m1.w*.60+m2.w*.34+(t.z-.35)*.30; if(dE<${RL.sw.plaster > 1 ? '12.' : '8.5'}&&fk>${c1}-.02){ float D=smoothstep(${c1},${b1},fk)*.010+smoothstep(${c2},${b2},fk)*.026; po=-pv/pn*D*pk; m1=TG((uv+po)*.137+.37,8.,.137); m2=TG((uv+po)*.47+.11,8.,.47); fk=m1.w*.60+m2.w*.34+(t.z-.35)*.30; vec2 su=uv+po+vec2(.007,.026); float fs=TG(su*.137+.37,8.,.137).w*.60+${RL.sw.plaster > 1 ? 'TG(su*.47+.11,8.,.47).w' : 'm2.w'}*.34+(t.z-.35)*.30; lp=(smoothstep(${a1},${b1},fk)*(1.-smoothstep(${c1},${a1},fs))*.62+smoothstep(${a2},${b2},fk)*(1.-smoothstep(${c2},${a2},fs))*.72)*smoothstep(${RL.sw.plaster > 1 ? '12.,7.' : '8.5,6.'},dE); }`, 'plaster edge');
    S('vec4 bk=T(uv*.72,5.);', 'vec4 bk=vec4(.5,.5,.4,.4); if(fk>.60) bk=TG((uv+po)*.72,5.,.72); bk.z*=1.-.55*bk.w;', 'brick behind');
    S('b+=(r1+r2)*(m2.xy-.5)*3.5; ro=mix(ro,.93,e1); }', 'b+=(r1+r2)*(m2.xy-.5)*3.5; ro=mix(ro,.93,e1); alb*=1.-clamp(lp,0.,.85); alb*=1.-.35*pz*(1.-e1); }', 'plaster shade');
    S('T(uv*(mt==2?3.7:2.9)+.13,mt==2?2.:mt==6?6.:12.)', 'T(uv*(mt==2?3.7:mt==13?5.3:2.9)+.13,mt==2?2.:mt==6?6.:mt==13?9.:12.)', 'grain');
    S('(gnd?1.:mt==13?.20:mt==0?.14:.45);', '(gnd?1.:mt==13?.80:mt==0?.16:.60);', 'grain 2');
    S('b+=(dt.xy-.5)*k*.6; ', `b+=(dt.xy-.5)*k*.6; if(mt==2){ float kw=smoothstep(${G > 1 ? '7.5,2.2' : '5.5,2.'},dd); if(kw>0.){ vec4 ${G > 1 ? 'd3=T(uv*1.63+.31,2.),d4=T(uv*8.7+.17,2.)' : 'd4=T(uv*8.7+.17,2.),d3=t.yxzw'}; float ck=smoothstep(.36,.20,d3.z)*smoothstep(.50,.34,d4.z*.5+dt.z*.5); alb*=mix(1.,(.52+dt.z*1.25)*(.70+d4.z*.78),kw*.85); alb*=1.-.78*ck*kw; b+=((dt.xy-.5)*1.15+(d4.xy-.5)*.85+(d3.xy-.5)*.7)*kw; ro=clamp(ro+(dt.z-.4)*.45*kw+ck*.3,.2,.95); } } else if(mt==13&&!gnd){ float kp=smoothstep(${G > 1 ? '8.,3.' : '6.,3.'},dd); if(kp>0.){ vec4 tr=T(uv*vec2(1.05,.80)+.4,12.),fn=dd<${G > 1 ? '4.5' : '2.8'}?texture(uTex,vec3(uv*17.+.2,9.)):vec4(.5,.5,.42,.4); b+=((tr.xy-.5)*1.05+(fn.xy-.5)*.40)*kp; alb*=mix(1.,(.80+tr.z*.46)*(.78+fn.z*.52),kp); } } else if(dd<3.6&&mt!=6&&mt!=0){ vec4 d2=texture(uTex,vec3(uv*13.7+.4,9.)); float k2=smoothstep(3.6,1.2,dd); alb*=mix(1.,.72+d2.z*.72,k2*.7); b+=(d2.xy-.5)*k2*.45; } `, 'grain 3');
    // cold: rime on whatever looks up at an open sky, thickest along edges, gone where a lamp or a roof keeps it warm
    if (typeof OUTSKY !== 'undefined') { S('  vec3 T=abs(N.y)>.95?vec3(1,0,0)', ` if((mt==2||mt==13||mt==5||mt==10||mt==1)&&dE<${RL.sw.rime > 1 ? '24.' : '15.'}){ vec3 gN=normalize(vN); float fo=texture(uLM,(vW.xz+gN.xz*.7-uLMR.xy)*uLMR.zw).a; if(fo>.30){ vec4 f2=T(uv*8.3+.6,12.),f1=${RL.sw.rime > 1 ? 'T(uv*.83+.2,8.)' : 'f2.yzxw*.3+t*.7'}; float up=gN.y*.62+(1.-vA)*.55+(f1.w-.5)*.75+(f2.z-.4)*.55,fr=smoothstep(.34,.74,up)*smoothstep(.30,.62,fo)*smoothstep(${RL.sw.rime > 1 ? '24.,10.' : '15.,8.'},dE); alb=mix(alb,vec3(.50,.60,.74)*(.62+f2.z*.62),fr*.80); ro=mix(ro,.62,fr); me*=1.-fr; b=mix(b,(f2.xy-.5)*1.5,fr*.7); } }
  vec3 T=abs(N.y)>.95?vec3(1,0,0)`, 'rime');
      S('alb*=mix(.36,1.42,rd)*mix(.8,1.15,m2.w); b=(k1.xy-.5)*3.0+(k2.xy-.5)*1.7;', 'alb*=mix(.20,1.62,rd*rd*(3.-2.*rd))*mix(.72,1.2,m2.w); b=(k1.xy-.5)*4.2+(k2.xy-.5)*2.8;', 'bark'); }
    return f;
  },
};
{ const s0 = RL.surf; RL.surf = function (f) { return RMT.surf(s0.call(this, f)); }; }


// Soot, dust and rust on the metal and the paint of the train
{const s0=RL.surf;RL.surf=function(f){f=s0.call(this,f);if(/#define VIEW|#define SKIN|#define REFL/.test(f))return f;const K='vec3 T=abs(N.y)>.95?vec3(1,0,0)',i=f.indexOf(K);if(i<0)return f;
return f.slice(0,i)+`if((mt==10||mt==11)&&abs(vW.x)<6.5&&vW.z>-71.&&vW.z<56.&&vW.y>.05&&vW.y<9.){ vec3 gn=normalize(vN),p=vW; vec2 a=abs(gn.x)>.6?p.zy:abs(gn.y)>.6?p.xz:p.xy; vec4 q1=texture(uTex,vec3(a*.13+.3,8.)),q2=texture(uTex,vec3(a*.47+.1,8.)),q3=texture(uTex,vec3(vec2(a.x*1.1,a.y*.09)+.6,8.)); float n=q1.w*.55+q2.w*.45; float lu=dot(alb,vec3(.3,.59,.11));
 float red=smoothstep(.10,.30,alb.r-alb.g*1.6), low=1.-smoothstep(.2,2.6,p.y), up=max(gn.y,0.);
 alb=mix(alb,mix(vec3(lu),alb,.72)*.72,red); alb*=mix(1.,.50+q3.w*.95,.75);
 float du=smoothstep(.40,.78,n+low*.30+up*.16+(q2.z-.35)*.25)*(.34+.42*low); alb=mix(alb,vec3(.40,.255,.15)*(.7+.6*q2.z),du*.85);
 float ru=smoothstep(.56,.70,q2.w*.6+q3.w*.45)*.55; alb=mix(alb,vec3(.23,.085,.035)*(.6+.9*q2.z),ru*(.35+.65*red+.3*low));
 float so=smoothstep(3.6,6.2,p.y)*smoothstep(.30,.65,n+.12); alb*=1.-.62*so; ro=clamp(ro+.30*du+.34*ru+.30*so+.10+(q2.z-.4)*.35,.08,.98); b+=(q2.xy-.5)*.22; }
 `+f.slice(i)}}
