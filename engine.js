'use strict';
// ---------- maths
const {sin,cos,PI,min,max,abs,sqrt,hypot,random,exp,floor,atan2}=Math;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const perp=(v,n)=>nrm(add(v,n,-dot(v,n)));
// matrices: column-major, 16 numbers
const basis=(x,y,z,p=[0,0,0])=>[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1];
const I4=()=>basis([1,0,0],[0,1,0],[0,0,1]),T=(x,y,z)=>basis([1,0,0],[0,1,0],[0,0,1],[x,y,z]);
const RX=a=>basis([1,0,0],[0,cos(a),sin(a)],[0,-sin(a),cos(a)]),RY=a=>basis([cos(a),0,-sin(a)],[0,1,0],[sin(a),0,cos(a)]),RZ=a=>basis([cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1]);
const SC=(x,y,z)=>basis([x,0,0],[0,y,0],[0,0,z]);
const mm=(...m)=>m.reduce((a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o});
const mp=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const md=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];
const tr3=m=>[m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,0,0,0,1];
const lookM=(e,c,up=[0,1,0])=>{const z=nrm(sub(e,c)),x=nrm(cross(up,z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]};
const ortho=(w,h,n,f)=>[1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1];
// seeded random, so the ground looks the same every time
let _s=7;const rnd=()=>{_s=(_s*1664525+1013904223)>>>0;return _s/4294967296},rr=(a,b)=>a+(b-a)*rnd();

// ---------- GL
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl)throw Error('no-webgl2');
// 0 full, 1 phone, 2 light: set by the page before this file loads
const TIER=window.TIER|0,HQ=!!window.HQ,SHN=HQ?2048:[2048,1536,1024][TIER];
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();window.bootFail&&bootFail('graphics-lost')});
const HDR=gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
if(gl)gl.getExtension('EXT_float_blend');
const H='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n#define HQ '+(HQ?1:0)+'\n';
function prog(v,f,locs={}){
  const p=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,H+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+'\n'+(H+s).split('\n').map((l,i)=>i+1+' '+l).join('\n').slice(0,0));gl.attachShader(p,o)}
  for(const k in locs)gl.bindAttribLocation(p,locs[k],k);
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}
  return{p,u}}
const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
function tex(w,h,data,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  const f=o.f||gl.RGBA8;if(data&&data.nodeName)gl.texImage2D(gl.TEXTURE_2D,0,f,gl.RGBA,gl.UNSIGNED_BYTE,data);else gl.texImage2D(gl.TEXTURE_2D,0,f,w,h,0,o.fmt||gl.RGBA,o.ty||gl.UNSIGNED_BYTE,data||null);
  const wr=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,o.near?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.near?gl.NEAREST:o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  if(o.mip){gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8)}
  return t}
const bindT=(u,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};

// ---------- shared shading
const KEY=nrm([-.62,.72,.50]);
const LIGHT=`
uniform vec3 uEye;uniform mat4 uLVP;uniform sampler2DShadow uShadow;uniform sampler2D uNoise;uniform float uT,uWet,uDark,uSno,uDay;uniform int uV;
const vec3 L0=vec3(${KEY.map(x=>x.toFixed(4))});
const vec3 L1=vec3(.66,.55,.52),L2=vec3(-.55,.50,-.67),L3=vec3(.60,.52,-.61);
float lane(vec3 p){ // the houses on the sunny side throw half of the lane into shade, and the washing throws its own
 float d=max(p.x+5.2,0.),y=p.y+d*1.161,z=p.z+d*.806;float id=floor((z+11.)/7.6);float h=6.42-.9*step(.62,fract(id*.37+.1))+.9*step(abs(fract((z+11.)/7.6)-.32),.07);float soft=.03+.05*d;float s=smoothstep(h-soft,h+soft,y);
 if(d<.95)s*=mix(1.,smoothstep(3.0,3.12,p.y),step(p.y,3.05)*step(.02,d));return mix(mix(.10,1.,s),.62,min(1.,uWet*1.5));}
float shadow0(vec3 p,vec3 n);
float shadow(vec3 p,vec3 n){float s=shadow0(p,n);return uV==5?s*lane(p+n*.03):s;}
float shadow0(vec3 p,vec3 n){vec4 q=uLVP*vec4(p+n*.012,1.);vec3 s=q.xyz/q.w*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
 float a=0.;s.z-=.0006;
#if HQ
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)a+=texture(uShadow,s+vec3(vec2(i,j)*1.25/${SHN}.,0.));return a/25.;
#else
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=texture(uShadow,s+vec3(vec2(i,j)*vec2(1.3,1.3)/${SHN}.,0.));return a/9.;
#endif
 }
vec3 sky0(vec3 d){float y=d.y;
 if(uV==1)return mix(vec3(.46,.76,.95),vec3(.030,.20,.66),smoothstep(0.,.50,y));
 if(uV==2)return mix(vec3(.44,.64,.92),vec3(.035,.13,.48),smoothstep(0.,.55,y));
 if(uV==3)return mix(vec3(1.05,.56,.22),vec3(.17,.31,.58),smoothstep(-.02,.42,y));
 if(uV==5)return mix(vec3(.66,.82,.94),vec3(.07,.30,.72),smoothstep(-.02,.55,y));
 if(uV==6){float a6=max(0.,dot(normalize(d.xz+1e-4),vec2(-.86,.51)));vec3 h6=mix(vec3(.74,.56,.50),vec3(1.45,.80,.36),pow(a6,4.));return mix(h6,vec3(.22,.36,.62),smoothstep(-.02,.55,y));}
 if(uV==4)return mix(vec3(.86,.36,.16),vec3(.10,.035,.050),smoothstep(0.,.50,y));
 float az=max(0.,dot(normalize(d.xz+1e-4),normalize(vec2(.75,.66))));
 vec3 hz=mix(vec3(.30,.27,.38),vec3(1.25,.52,.22),pow(az,3.));
 vec3 c=mix(hz,vec3(.17,.20,.40),smoothstep(-.02,.28,y));c=mix(c,vec3(.030,.055,.155),smoothstep(.18,.85,y));return c;}
vec3 sky(vec3 d){vec3 c=sky0(d);
 if(uDay>0.){float y=max(d.y,0.),a=max(0.,dot(normalize(d.xz+1e-4),vec2(-.86,.51)));vec3 e=mix(mix(vec3(.74,.50,.44),vec3(1.40,.66,.24),pow(a,3.)),mix(vec3(.20,.27,.50),vec3(.10,.15,.34),uDay),smoothstep(-.02,.50,y));c=mix(c,e,uDay*.85);} // the match goes on, the sun goes down
float gk=max(uWet*.88,uSno*.70);if(gk<=0.)return c;vec3 g=uV==4?vec3(.46,.17,.07):uV==0?vec3(.075,.085,.12):mix(vec3(.30,.34,.39),vec3(.15,.18,.22),smoothstep(0.,.5,d.y));if(uSno>0.)g=mix(g,uV==0?vec3(.13,.14,.19):vec3(.62,.66,.74),uSno);return mix(c,g,gk);}
float D(float nh,float a){a*=a;float d=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*d*d);}
vec3 brdf(vec3 alb,vec3 N,vec3 V,vec3 L,float r,vec3 F0,float w){vec3 h=normalize(L+V);float nl=dot(N,L),nv=max(dot(N,V),.05),nh=max(dot(N,h),0.);
 float d=max((nl+w)/(1.+w),0.);vec3 F=F0+(1.-F0)*pow(1.-max(dot(V,h),0.),5.);float k=r*r*.5;float nlc=max(nl,0.);
 return alb*d+F*D(nh,r)*nlc*.25*3.1416/((nlc*(1.-k)+k)*(nv*(1.-k)+k));}
vec3 lit(vec3 alb,vec3 N,vec3 P,float r,float metal,float ao,float sh,float wrap){
 vec3 V=normalize(uEye-P);vec3 F0=mix(vec3(.04),alb,metal);vec3 A=alb*(1.-metal);
 bool sun=uV>0&&uV!=4; // one sun outdoors: it does the work, and what it does not reach is lit by the sky. At night four towers, the two behind the players are strongest
 vec3 c=brdf(A,N,V,L0,r,F0,wrap)*(sun?(uV==3||uV==6?vec3(3.05,2.52,1.86):vec3(2.85,2.62,2.26)):vec3(1.98,1.88,1.74))*sh*mix(vec3(1.),vec3(.98,.70,.44),uDay*.85);
 float s2=mix(1.,sh,.25)*mix(ao,1.,.35);
 c+=brdf(A,N,V,normalize(L1),r,F0,wrap)*(sun?vec3(.34,.30,.26):vec3(.80,.60,.46))*s2;
 c+=brdf(A,N,V,normalize(L2),r,F0,wrap)*(sun?vec3(.24,.30,.42):vec3(.78,.90,1.18))*s2;
 c+=brdf(A,N,V,normalize(L3),r,F0,wrap)*(sun?vec3(.24,.30,.42):vec3(.74,.82,1.02))*s2;
 vec3 amb=mix(vec3(.11,.14,.075),vec3(.30,.33,.46),N.y*.5+.5);
 c+=A*amb*ao;if(uV>0)c+=A*ao*(uV==1?vec3(.26,.29,.32):uV==2?vec3(.20,.24,.32):uV==3?vec3(.28,.20,.11):uV==5?vec3(.24,.22,.19):uV==6?vec3(.25,.19,.15):vec3(.19,.085,.045));
 vec3 R=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),5.);
 c+=(F0+(1.-F0)*f*(1.-r)*.8)*sky(vec3(R.x,abs(R.y),R.z))*ao*(1.-r*.6);
 if(uDay>0.)c=mix(c,c*vec3(1.02,.94,.88),uDay);if(any(isnan(c))||any(isinf(c)))return alb*.3;c*=1.-.42*uWet;
 if(uDark>0.){vec2 tq=P.xz-vec2(0.,8.84);float e=dot(tq,tq);c=mix(c,A*(vec3(.95,1.05,1.25)*exp(-e/150.)*(.35+.65*clamp(N.y*.5+.5,0.,1.))+vec3(.030,.034,.050)),uDark*.97);} // only the players' phones
 return min(c,vec3(24.));}
vec3 bump(vec3 N,vec3 P,float h,float k){vec3 dx=dFdx(P),dy=dFdy(P);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float d=dot(dx,r1);
 vec3 g=sign(d)*(hx*r1+hy*r2);return normalize(max(abs(d),1e-9)*N-k*g);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;
const AL={aP:0,aN:1,aJ:2,aW:3,aC:4,aM:5,aU:6,aT:7};
// ---------- skinned character
const VS_SKIN=`in vec4 aP;in vec4 aN;in uvec4 aJ;in vec4 aW;in vec2 aT;out vec2 vT;uniform vec3 uMn,uSz,uOff;uniform mat4 uB[17];uniform mat4 uVP,uModel;uniform bool uRigid;
out vec3 vB,vW,vN,vS;out float vA,vM;
uniform vec3 uFc;vec3 morph(vec3 p,vec3 h){if(h.y>.10||h.z<-.13)return p;float s=h.x<0.?-1.:1.,u=abs(h.x);float a=exp(-pow((h.y+.042)/.030,2.)-pow((u-.052)/.026,2.)-pow((h.z+.012)/.045,2.));float j=exp(-pow((h.y+.088)/.026,2.))*smoothstep(.012,.05,u)*smoothstep(-.12,-.05,h.z);float n=exp(-pow((h.y+.030)/.017,2.)-pow(u/.017,2.))*smoothstep(-.005,.012,h.z);p.x+=s*(a*uFc.x*.0085+j*uFc.y*.0085+n*u*uFc.z*.55);p.z+=a*uFc.x*.0045;return p;}
uniform float uBd,uUmp;
void main(){vT=aT;vM=aP.w*16.;vB=aP.xyz*uSz+uMn;vec3 p=vB+uOff;if(uBd>.5&&!uRigid&&p.y>1.40){vec3 h=p-vec3(0.,1.505,.085);float e=length((h-vec3(0.,-.03,.02))/vec3(.064,.092,.088));float q=smoothstep(.96,1.25,e)*smoothstep(-.06,.02,h.y);vec3 c=vec3(0.,.030,-.080),r=vec3(.0765,.086,.098),z=(h-c)/r;float l=length(z);if(l<1.)h=mix(h,c+z/l*r,q);p=h+vec3(0.,1.505,.085);}if(!uRigid&&p.y>1.36&&(uFc.x!=0.||uFc.y!=0.||uFc.z!=0.))p=morph(p,p-vec3(0.,1.505,.085));mat4 m=uRigid?uModel:uB[aJ.x]*aW.x+uB[aJ.y]*aW.y+uB[aJ.z]*aW.z+uB[aJ.w]*aW.w;
if(uUmp>.5&&uUmp<2.5&&!uRigid&&abs(vM-3.)<.5&&p.y<.62){vec2 c=vec2(p.x<0.?-.105:.105,-.010);float t=smoothstep(.60,.50,p.y);float calf=exp(-pow((p.y-.35)/.10,2.)),knee=exp(-pow((p.y-.49)/.05,2.));p.xz=c+(p.xz-c)*mix(1.,.62+.20*calf+.14*knee,t);}vec4 w=m*vec4(p,1.);vW=w.xyz;vN=mat3(m)*aN.xyz;{vec3 hs=p-vec3(0.,1.505,.085)-vec3(0.,-.035,-.035);vS=mat3(m)*normalize(hs/vec3(.0056,.0130,.0105));}vA=max(aN.w,0.);gl_Position=uVP*w;}`;
const FS_CHAR=`in vec2 vT;uniform sampler2D uBody;in vec3 vB,vW,vN,vS;in float vA,vM;out vec4 o;uniform int uMat;uniform sampler2D uFace2;uniform vec3 uKit[5],uSkin;uniform float uUmp,uMir,uBack,uBeard,uPal,uPhoto,uHm;uniform vec3 uHC,uMain;uniform sampler2D uFace,uShirt;`+LIGHT+`
uniform vec3 uEx;uniform vec2 uMo;
// the look on a face. uEx: how much it smiles (below 0: the corners go down), how far the mouth is open, and the brows (up, or drawn together below 0). The picture of the face is pulled a little, never painted over
#define MO (vec2(-.002,-.058)+uMo)
vec2 mim(vec2 b){if(dot(abs(uEx),vec3(1.))<.02)return b;vec2 m=b-MO,q=m/vec2(.036,.024);float w=exp(-dot(q,q)),ax=abs(m.x),x=b.x,y=b.y;
 y-=uEx.x*.0115*w*smoothstep(.006,.028,ax);x-=m.x*.13*uEx.x*w;y+=uEx.y*w*(m.y>-.001?-.0040:.0125);
 float bw=smoothstep(.006,.013,b.y)*smoothstep(.046,.028,b.y),in_=smoothstep(.040,.012,abs(b.x+.002));y-=bw*(uEx.z>0.?.0050*uEx.z:.0048*uEx.z*in_);if(uEx.z<0.)x+=bw*in_*sign(b.x+.002)*.0022*-uEx.z;return vec2(x,y);}
vec3 mouth(vec3 a,vec2 b,float z){float o=uEx.y;if(o<.06||z<-.03)return a;vec2 m=b-MO-vec2(0.,-.0062*o),r=vec2(.0150+.0060*max(uEx.x,0.)-.002*o,.0022+.0128*o);m.y+=uEx.x*.004*(1.-pow(min(abs(m.x)/r.x,1.),2.))*o;float d=length(m/r),k=smoothstep(1.08,.90,d);vec3 c=mix(vec3(.035,.008,.007),vec3(.21,.045,.040),smoothstep(-.1,-.75,m.y/r.y));
 float th=smoothstep(.34,.46,m.y/r.y)*smoothstep(1.02,.86,d);c=mix(c,vec3(.60,.56,.49)*(.82+.18*step(.12,fract(m.x*205.))),th);return mix(a,c,k);}
uniform float uBk;vec3 lids(vec3 a,sampler2D f,vec2 b,vec2 uv,float pw){if(uBk<=0.)return a;vec2 e1=(b-vec2(-.0335,-.0030))/vec2(.0215,.0088),e2=(b-vec2(.0300,-.0005))/vec2(.0215,.0088);vec2 e=dot(e1,e1)<dot(e2,e2)?e1:e2;float ed=1.-2.*uBk+.35*e.x*e.x*uBk;float in_=smoothstep(1.15,.80,dot(e,e));vec3 c=pow(textureLod(f,uv+vec2(0.,.048),2.).rgb,vec3(pw));c=mix(vec3(dot(c,vec3(.33))),c,1.25)*mix(.62,.80,smoothstep(-.7,.8,e.y));c*=1.-.90*smoothstep(.42,.10,abs(e.y-max(ed,-.62)+.10*(1.-e.x*e.x)))*smoothstep(1.1,.7,abs(e.x));return mix(a,c,in_*smoothstep(ed-.12,ed+.12,e.y));}
float buzz(vec3 h){float e=length((h-vec3(0.,-.03,.02))/vec3(.064,.092,.088));return smoothstep(1.,1.07,e)*smoothstep(-.045,-.02,h.y+.25*min(h.z+.06,0.));}
// cloth: long soft creases that pull from the armpits and gather at the waist, and stack above the shoes on trousers
float crease(float x){float t=abs(fract(x)-.5)*2.;return t*t*(3.-2.*t);}
float foldS(vec3 B){float sx=abs(B.x),w=textureLod(uNoise,vec2(B.x*.9+B.z*.7,B.y*.8+.2)*.6,3.2).r,w2=textureLod(uNoise,vec2(B.x*1.7-B.z,B.y*1.3+.6)*.6,3.2).g;float arm=smoothstep(.19,.215,sx);
 float a=crease((B.y-1.30)*3.6+(sx+B.z*.5)*5.2+w*2.6),b=crease(B.y*7.5+B.z*2.+w2*3.2-sx*2.);float low=smoothstep(1.12,.90,B.y);float body=mix(a*smoothstep(.35,.62,w2),b*smoothstep(.30,.60,w),low);
 float sl=crease(dot(vec2(sx,B.y),vec2(.643,-.766))*13.+w*2.4);return mix(body,sl*.7,arm);}
float foldT(vec3 B){float w=textureLod(uNoise,vec2(B.x*1.2+B.z*.9,B.y*.7)*.6,3.2).g,w2=textureLod(uNoise,vec2(B.x*2.+B.z,B.y*1.1+.4)*.6,3.2).r;float knee=exp(-pow((B.y-.52)/.11,2.)),hip=smoothstep(.70,.86,B.y),shin=smoothstep(.34,.10,B.y);
 float r=crease(B.y*11.+(B.z+abs(B.x))*4.+w*3.4);float l=crease((B.x+B.z*.6)*9.+w2*2.6);return mix(l*.55*smoothstep(.3,.6,w),r,clamp(knee*.8+hip*.7+shin,0.,1.)*smoothstep(.28,.55,w2));}
float weave(vec3 B){return HQ==1?sin(B.x*2100.+B.z*900.)*sin(B.y*2100.)*.05:0.;}
float dots(vec2 p,float r){vec2 g=p;float row=floor(g.y);g.x+=mod(row,2.)*.5;vec2 f=fract(g)-.5;float d=length(f)-r;return 1.-smoothstep(-fwidth(d),fwidth(d),d);}
void main(){vec3 N=normalize(vN);float ao=vA,r=.8,w=.0,m=0.;vec3 a=vec3(.5);vec3 extra=vec3(0.);float sh=shadow(vW,N);
 vec3 B=vB;const vec3 rust=vec3(.40,.030,.018),cream=vec3(.80,.74,.62),navy=vec3(.018,.022,.05);
 if(uMat==0){vec2 bm=B.z>-.04?mim(B.xy):B.xy,uv=vec2(.5+bm.x/.35,(408.-bm.y/.00035)/1000.);a=mouth(lids(pow(texture(uFace,uv).rgb,vec3(2.2)),uFace,B.xy,uv,2.2),B.xy,B.z);
  float front=smoothstep(-.075,-.025,B.z);vec3 sk=uSkin;a=mix(sk,a,max(front*smoothstep(-.155,-.10,B.y),0.));a*=1.04;if(uPhoto>.5)N=normalize(mix(N,normalize(vS),.80*front));
  float g=dot(a,vec3(.33));float n=texture(uNoise,B.xy*38.).r;a=mix(a,vec3(.010,.008,.007)*uHC,smoothstep(.0585,.0635,abs(B.x-.001))*smoothstep(-.03,.0,B.y)*step(.9,uHm)*step(uHm,1.5));if(uHm<.5)a=mix(a,uSkin,max(buzz(B),smoothstep(.028,.05,B.y)));if(uHm>1.5)a=mix(a,mix(vec3(.010,.008,.007)*uHC,uSkin,.22+.25*n),buzz(B));
  float eye=max(1.-smoothstep(.006,.011,length((B.xy-vec2(-.0325,-.0025))*vec2(.62,1.25))),1.-smoothstep(.006,.011,length((B.xy-vec2(.029,.0005))*vec2(.62,1.25))));eye*=step(-.02,B.z);
  r=mix(uPhoto>.5?.80:.52,.13,eye*step(g,.35));r=mix(r,.38,smoothstep(.012,.004,length((B.xy-vec2(-.003,-.058))*vec2(.32,1.))));
  N=bump(N,vW,n,.00022*(1.-eye));w=.5;ao=mix(ao,1.,.25);
  vec3 V=normalize(uEye-vW);extra=a*vec3(.55,.16,.08)*pow(1.-max(dot(N,V),0.),2.5)*.5;}
 else if(uMat==30){vec2 ha=vec2(clamp(vT.x,.002,.998)*.5,vT.y),qx=dFdx(ha),qy=dFdy(ha);vec3 q=textureGrad(uBody,ha,qx,qy).rgb,q2=textureGrad(uBody,ha+vec2(.5,0.),qx,qy).rgb;float sd=q.r*2.;float ks=q2.r,kt=q2.g,kr=q2.b,kn=q.g;float cloth=ks+kt+kr;
  /* the neck inside the open collar was painted like the shirt: it is skin */{float nk=smoothstep(1.376,1.386,B.y)*smoothstep(.094,.084,abs(B.x))*smoothstep(-.03,-.01,B.z)*ks;ks-=nk;kn=max(kn,nk);sd=mix(sd,.93,nk);}
  vec3 raw=pow(vec3(sd),vec3(2.2))*vec3(.92,.89,.83);a=mix(raw,uKit[0],ks);
  /* the match kit: dark shoulders and sleeves over a bright body, a fine gold line between them, a dark panel down each side, and a double stripe on the trousers */
  float xx=abs(B.x),yk=B.y-(1.222+.20*xx),wd=.0022+fwidth(yk);vec3 dk=uKit[1]*1.5,gd=vec3(.86,.50,.09);float sl=smoothstep(.172,.176,xx),up=max(smoothstep(-wd,wd,yk),sl);
  a=mix(a,mix(dk,dk*.72,smoothstep(1.24,1.34,B.y)*(1.-sl)),up*ks);a=mix(a,gd,(1.-smoothstep(.0055,.0055+wd,abs(yk)))*(1.-sl)*ks);
  float pn=xx-(.118+.030*smoothstep(1.02,1.20,B.y));a=mix(a,dk,smoothstep(-.002,.002,pn)*(1.-up)*ks);a=mix(a,gd,(1.-smoothstep(.0028,.005,abs(pn)))*(1.-up)*ks);
  a=mix(a,uKit[1]*1.25,kt);float sx=abs(B.z+.005);a=mix(a,uKit[0],smoothstep(.024,.022,sx)*step(.09,xx)*kt);a=mix(a,gd,smoothstep(.0045,.003,abs(sx-.028))*step(.09,xx)*kt);a=mix(a,uKit[4],kr);a=mix(a,uKit[3],kn);a*=mix(1.,pow(clamp(sd,.4,1.5),1.6),min(1.,cloth+kn));
  float ax=abs(B.x);if(uBack>0.&&ax<.17){vec2 u=vec2(.5+(B.z<0.?-B.x:B.x)*uMir/.34,(1.36-B.y)/.34);a=mix(a,uKit[4],texture(uShirt,vec2(u.x*.5+(B.z<0.?0.:.5),u.y)).a*ks);}
  N=bump(N,vW,texture(uNoise,B.xy*60.).g*.10+weave(B),.0006*cloth);r=mix(.62,.78,cloth);r=mix(r,.5,kn);w=mix(.05,.3,kn);vec3 V=normalize(uEye-vW);extra=(a*.9+.05)*pow(1.-max(dot(N,V),0.),2.6)*1.15*cloth;}
 else if(uMat>=20){int k=uMat==20?int(vM+.5):uMat-10;float n=texture(uNoise,B.xy*30.).r;const vec3 HF=vec3(0.,1.505,.085);
  if(k==0){vec3 h=B-HF;vec2 hm=h.z>-.04?mim(h.xy):h.xy;vec2 uv=vec2(.5+hm.x/.35,(408.-hm.y/.00035)/1000.);vec3 f=pow(texture(uFace2,uv).rgb/vec3(.784,.588,.478),vec3(2.2));if(uPhoto<.5)f=mouth(lids(f*vec3(.586,.311,.197),uFace2,h.xy,uv,2.2),h.xy,h.z)/vec3(.586,.311,.197);f=mix(vec3(1.),f,smoothstep(-.075,-.03,h.z));f*=1.-uBeard*.72*smoothstep(-.030,-.048,h.y)*smoothstep(-.115,-.095,h.y)*smoothstep(-.09,-.06,h.z)*smoothstep(.018,.030,length((h.xy-vec2(0.,-.062))*vec2(.62,1.4)))*(.7+.5*n);a=uKit[3]*f;if(uPhoto>.5){vec3 q=mouth(lids(pow(texture(uFace2,uv).rgb,vec3(2.2)),uFace2,h.xy,uv,2.2),h.xy,h.z);N=normalize(mix(N,normalize(vS),.80*smoothstep(-.075,-.025,h.z)));a=mix(uKit[3],q,smoothstep(-.075,-.025,h.z)*smoothstep(-.155,-.10,h.y));a=mix(a,vec3(.010,.008,.007)*uHC,smoothstep(.0585,.0635,abs(h.x))*smoothstep(-.02,.01,h.y)*step(.9,uHm)*step(uHm,1.5));if(uHm<.5)a=mix(a,uKit[3],max(buzz(h),smoothstep(.028,.05,h.y)));if(uHm>1.5)a=mix(a,mix(vec3(.010,.008,.007)*uHC,uKit[3],.22+.25*n),buzz(h));}r=uPhoto>.5?.82:.5;w=.5;}
  else if(k==1){if(uHm<.5||uHm>1.5)discard;a=vec3(.010,.008,.007)*uHC*(.5+1.1*n);r=.55;N=bump(N,vW,texture(uNoise,B.xy*vec2(50.,9.)).r,.0016);}
  else if(k==4||k==5){a=uKit[3]*(.92+.16*n);r=.5;w=.3;}
  else if(k==2){a=uKit[0];float ax=abs(B.x);vec2 sq=vec2(ax-.162,B.y-1.305);float h=dot(sq,vec2(.643,-.766));a=mix(a,uKit[4],smoothstep(.003,.0,abs(h-.222)-.009)*step(.215,ax));a=mix(a,uKit[4],smoothstep(.004,.002,abs(ax-.135-.02*sin(B.y*9.))-.006)*step(B.y,1.2)*step(ax,.2)*step(uPal,.5));a=mix(a,uKit[4],step(1.352,B.y)*step(ax,.09));
   if(uPal>.5){float dr=.30*smoothstep(1.13,.87,B.y);a=mix(a,uKit[4],dots(B.xy*34.,dr)*smoothstep(.05,.09,dr)*step(ax,.2));a=mix(a,uKit[4],dots(vec2(h,atan(B.z+.015,dot(sq,vec2(.766,.643)))*.0573)*36.,.24)*smoothstep(.20,.205,ax));}
   if(uBack>0.&&ax<.17){vec2 u=vec2(.5+(B.z<0.?-B.x:B.x)*uMir/.34,(1.36-B.y)/.34);a=mix(a,uKit[4],texture(uShirt,vec2(u.x*.5+(B.z<0.?0.:.5),u.y)).a);}
   {float fo=foldS(B);N=bump(N,vW,fo*6.+texture(uNoise,B.xy*60.).g*.10*float(1-HQ)+weave(B),.0009);ao*=.90+.10*fo;}r=.74;w=.08;}
  else if(k==3){a=uKit[1];a=mix(a,uKit[4],smoothstep(.010,.008,abs(B.z))*step(.1,abs(B.x)));{float fo=foldT(B);N=bump(N,vW,fo*7.+weave(B),.0014);ao*=.88+.12*fo;}r=.75;w=.08;}
  else if(k==6){a=mix(vec3(.8),uKit[1]*.6+.02,step(B.y,.026));r=.45;}
  else{a=uKit[2];r=.6;N=bump(N,vW,texture(uNoise,B.xy*30.).g,.0001);}
  if(uUmp>.5&&uUmp<2.5){float ax=abs(B.x),an=atan(B.z,ax-.10);
   if(k==2&&uUmp>1.5){a=uKit[3]*(.90+.20*n);float hr=texture(uNoise,B.xy*vec2(70.,46.)).b*smoothstep(.13,.03,ax)*smoothstep(1.02,1.16,B.y)*smoothstep(1.40,1.28,B.y)*step(0.,B.z);a=mix(a,vec3(.10,.09,.085),smoothstep(.55,.80,hr)*.7);a*=1.-.35*smoothstep(.010,.004,length(vec2(ax-.085,B.y-1.235)))*step(0.,B.z);r=.5;w=.35;ao=mix(ao,1.,.5);}
   else if(k==2){vec2 q=vec2(B.x*(B.z<0.?-1.:1.),B.y)*15.+.35*vec2(sin(B.y*31.),sin(B.x*27.));vec2 c0=floor(q),f=fract(q)-.5;float h0=h21(c0+3.),an2=atan(f.y,f.x)+h0*6.;float fl=smoothstep(.02,-.02,length(f)-.30-.10*cos(an2*5.));float lf=smoothstep(.02,-.02,abs(f.x+f.y*.6)-.05)*step(length(f),.48);a=vec3(.24,.022,.055);a=mix(a,vec3(.035,.10,.055),lf);a=mix(a,h0<.5?vec3(.52,.30,.045):vec3(.50,.45,.37),fl);a=mix(a,vec3(.34,.05,.03),smoothstep(.10,.07,length(f))*fl);
    float open_=smoothstep(.006,.0,ax-.055*smoothstep(1.06,1.40,B.y))*step(.0,B.z)*step(1.06,B.y);a=mix(a,uKit[3],open_);}
   if(k==3){float hem=.545+.035*texture(uNoise,vec2(an*1.7,.3)).r-.02+.03*abs(fract(an*3.2)-.5);float sh0=step(hem,B.y);vec3 dn=mix(vec3(.10,.17,.30),vec3(.30,.38,.50),texture(uNoise,B.xy*vec2(6.,3.)).r)*(.90+.12*texture(uNoise,B.xy*40.).g);float rip=max(smoothstep(.055,.035,length((B.xy-vec2(.105,.70))*vec2(.8,1.7))),smoothstep(.05,.03,length((B.xy-vec2(-.12,.64))*vec2(.7,1.9))))*step(0.,B.z);float th=step(.55,fract(B.y*70.+.6*sin(B.x*60.)));dn=mix(dn,mix(uKit[3],vec3(.66,.66,.62),th*.75),rip);dn=mix(dn,vec3(.72,.72,.68),smoothstep(.022,.0,B.y-hem)*.75);float patch_=step(abs(B.x+.11),.035)*step(abs(B.y-.80),.03)*step(0.,B.z);dn=mix(dn,vec3(.62,.12,.06),patch_);if(uUmp>1.5){vec2 bq=vec2(an*1.6,B.y*13.);vec2 bc=fract(bq)-.5;float pt=smoothstep(.02,-.02,length(bc*vec2(1.,1.))-.27-.08*cos(atan(bc.y,bc.x)*5.));dn=mix(vec3(.02,.24,.42),vec3(.85,.40,.05),pt);dn=mix(dn,vec3(.8,.78,.7),smoothstep(.020,.012,abs(B.y-hem-.02)));}a=mix(uKit[3]*(.86+.2*n),dn,sh0);r=mix(.5,.85,sh0);w=.25;}
   if(k==6){float sole=step(B.y,.022);a=mix(uKit[3],vec3(.05,.16,.50),sole);float zf=B.z-.03;float strap=smoothstep(.016,.010,abs(abs(B.x)-.10-.045*smoothstep(.10,-.04,zf)+.02))*step(.03,B.y);float st2=smoothstep(.022,.014,abs(zf-.035-.6*abs(abs(B.x)-.115)))*step(.028,B.y);a=mix(a,vec3(.05,.20,.62),max(st2,strap*0.));r=.6;}
  }
  a*=mix(vec3(1.),vec3(1.),uPal);vec3 V=normalize(uEye-vW);extra=a*pow(1.-max(dot(N,V),0.),3.)*.3;}
 else if(uMat==1){a=uSkin*1.02;float n=texture(uNoise,B.xy*30.).r;a*=.93+.14*n;r=.5;w=.3;N=bump(N,vW,n,.0003);}
 else if(uMat==2){a=uMain;float ax=abs(B.x);
  float arm=smoothstep(.20,.205,ax);float side=smoothstep(.0,.004,ax-.128+.05*smoothstep(1.25,.9,B.y)-.0*B.z)*step(B.y,1.21);
  vec2 q=vec2(B.x,B.y)*34.;float fade=smoothstep(1.10,.90,B.y)*.30;float dr=.30*smoothstep(1.13,.87,B.y);float d=dots(q,dr)*smoothstep(.05,.09,dr);
  vec2 sq=vec2(ax-.162,B.y-1.305);float sd=dots(vec2(dot(sq,vec2(.643,-.766)),atan(B.z+.015,dot(sq,vec2(.766,.643)))*.0573)*36.,.24);
  a=mix(a,uKit[4],d*step(ax,.2));a=mix(a,uKit[4],sd*arm);
  float cuff=smoothstep(.003,.0,abs(dot(vec2(ax-.162,B.y-1.305),vec2(.65,-.76))-.222)-.008);a=mix(a,uKit[4],cuff*step(.215,ax));
  a=mix(a,uKit[1],smoothstep(.0045,.0035,abs(length(vec2(ax-.0,B.z*1.05+.008))-.079)-.0+max(0.,1.355-B.y)*1.));
  if(ax<.17){vec2 u=vec2(.5+(B.z<0.?-B.x:B.x)*uMir/.34,(1.36-B.y)/.34);if(B.z<0.){a=mix(a,uKit[4],texture(uShirt,vec2(u.x*.5,u.y)).a);}else a=mix(a,uKit[4],texture(uShirt,vec2(.5+u.x*.5,u.y)).a);}
  float kn=texture(uNoise,B.xy*vec2(60.,60.)).g;float wv=sin(B.x*2600.)*sin(B.y*2600.);{float fo=foldS(B);N=bump(N,vW,fo*6.+texture(uNoise,B.xy*60.).g*.10*float(1-HQ)+weave(B),.0009);ao*=.90+.10*fo;}r=.74;w=.08;vec3 V=normalize(uEye-vW);extra=a*pow(1.-max(dot(N,V),0.),3.)*.35;}
 else if(uMat==3){a=uKit[1]*1.5;float st=smoothstep(.013,.011,abs(B.z+.0));a=mix(a,uMain,st*step(.1,abs(B.x)-.0));float kn=texture(uNoise,B.xy*40.).g;{float fo=foldT(B);N=bump(N,vW,fo*7.+weave(B),.0014);ao*=.88+.12*fo;}r=.74;w=.08;vec3 V=normalize(uEye-vW);extra=vec3(.03,.035,.06)*pow(1.-max(dot(N,V),0.),3.);}
 else if(uMat==4){a=vec3(.80,.77,.70);float ax=abs(B.x)-.109;float back=step(B.z,-.028);float str=step(abs(fract((B.y-.10)/.17)-.5),.12);
  a=mix(a,navy,back*str);a=mix(a,uMain,step(.655,B.y));a=mix(a,uMain,smoothstep(.0045,.0035,abs(ax))*step(.0,B.z)*step(B.y,.40));
  float dt=texture(uNoise,B.xy*3.).b;a*=.84+.2*dt;{float gr=texture(uNoise,B.xy*vec2(46.,30.)).g;float st=smoothstep(.0016,.0006,abs(abs(ax)-.034))*step(.35,fract(B.y*95.))*step(.12,B.y)*step(B.y,.60);a*=.93+.12*gr;a*=1.-.35*st;float sc=smoothstep(.60,.74,texture(uNoise,vec2(B.x*5.,B.y*2.3+.4)).r);a=mix(a,vec3(.42,.27,.18),sc*.28*step(0.,B.z));N=bump(N,vW,gr*.8-st*2.,.0005);}a=mix(a,vec3(.30,.36,.17),smoothstep(.17,.07,B.y)*.35*dt);r=.62;}
 else if(uMat==5){a=vec3(.82,.79,.72);float cu=dot(B-vec3(0.,.036,.062),vec3(0.,.742,.670));a=mix(a,uMain,step(.004,cu)*step(cu,.040)*step(abs(B.x),.022));a=mix(a,navy,step(.052,cu));a*=.85+.2*texture(uNoise,B.xy*20.).r;r=.6;}
 else if(uMat==7){float n=texture(uNoise,B.xy*vec2(26.,5.)).r;a=vec3(.0085,.0062,.0055)*uHC*(.4+1.2*n);N=bump(N,vW,n,.0025);r=.5;ao*=.8;}
 else{a=vec3(.82,.80,.76);a=mix(a,uMain,step(B.y,.024));a=mix(a,uMain,smoothstep(.007,.005,abs(B.z-.02-(B.y-.05)*.7))*step(.024,B.y));a*=.88+.18*texture(uNoise,B.xz*9.).r;r=.45;}
 vec3 c=lit(a,N,vW,r,m,ao,sh,w)+extra*(.4+.6*sh);o=vec4(c,1.);}`;
// ---------- hair strands
const VS_HAIR=`in vec4 aP;in vec4 aN;in vec4 aC;uniform mat4 uVP,uModel;uniform vec3 uEye,uSway;out vec3 vW,vTg;out vec2 vS;out float vR;
uniform vec3 uFc;vec3 morph(vec3 p,vec3 h){if(h.y>.10||h.z<-.13)return p;float s=h.x<0.?-1.:1.,u=abs(h.x);float a=exp(-pow((h.y+.042)/.030,2.)-pow((u-.052)/.026,2.)-pow((h.z+.012)/.045,2.));float j=exp(-pow((h.y+.088)/.026,2.))*smoothstep(.012,.05,u)*smoothstep(-.12,-.05,h.z);float n=exp(-pow((h.y+.030)/.017,2.)-pow(u/.017,2.))*smoothstep(-.005,.012,h.z);p.x+=s*(a*uFc.x*.0085+j*uFc.y*.0085+n*u*uFc.z*.55);p.z+=a*uFc.x*.0045;return p;}
void main(){float t=aP.w;vec4 w=uModel*vec4(uFc.x!=0.||uFc.y!=0.?morph(aP.xyz,aP.xyz):aP.xyz,1.);w.xyz+=uSway*t*t;vec3 g=normalize(mat3(uModel)*aN.xyz);vec3 s=normalize(cross(g,uEye-w.xyz));
w.xyz+=s*aN.w*aC.x*(1.-.75*t*t);vW=w.xyz;vTg=g;vS=vec2(aN.w,t);vR=aC.y;gl_Position=uVP*w;}`;
const FS_HAIR=`in vec3 vW,vTg;in vec2 vS;in float vR;out vec4 o;uniform vec3 uHC;uniform vec4 uTip;`+LIGHT+`
vec3 kk(vec3 T,vec3 V,vec3 L,vec3 a){float tl=dot(T,L);float d=sqrt(max(0.,1.-tl*tl));vec3 h=normalize(L+V);float th=dot(T,h);float s=sqrt(max(0.,1.-th*th));return a*d*.7+vec3(.055,.046,.042)*pow(s,90.)*(.3+vR)+a*1.6*pow(s,14.);}
void main(){vec3 T=normalize(vTg),V=normalize(uEye-vW);vec3 a=mix(vec3(.0065,.0048,.0044),vec3(.034,.015,.009),smoothstep(.6,1.,vS.y)*(.2+.8*vR))*uHC;
 a=mix(a,uTip.rgb*(.6+.7*vR),smoothstep(.30,.72,vS.y+.25*(vR-.5))*uTip.a);a*=.55+.9*vR;float sh=shadow(vW,V)*.8+.2;float core=.45+.55*smoothstep(.0,.55,vS.y);
 vec3 c=(kk(T,V,L0,a)*1.9*sh+kk(T,V,normalize(L1),a)*vec3(1.1,.8,.55)+kk(T,V,normalize(L2),a)*vec3(.6,.7,.95)+kk(T,V,normalize(L3),a)*vec3(.55,.62,.8)+a*.35)*core*(1.-.70*uDark);o=vec4(c,1.);}`;
// ---------- props, stadium
const VS_PROP=`in vec3 aP;in vec3 aN;in vec3 aC;in vec3 aM;in vec2 aU;uniform mat4 uVP,uModel;uniform vec2 uWnd;out vec3 vW,vN,vC,vL;flat out vec3 vM;out vec2 vU;
void main(){vec4 w=uModel*vec4(aP,1.);if(uWnd.x>0.&&w.y>2.2&&aC.g>aC.r*1.2&&aC.g>aC.b*1.2){float q=uWnd.y*2.1+w.x*.35+w.z*.27;w.xz+=vec2(sin(q)+.5*sin(q*2.7),cos(q*.9))*.035*uWnd.x*min(4.,w.y-2.2);}vW=w.xyz;vL=aP;vN=mat3(uModel)*aN;vC=aC;vM=aM;vU=aU;gl_Position=uVP*w;}`;
const FS_PROP=`in vec3 vW,vN,vC,vL;flat in vec3 vM;in vec2 vU;out vec4 o;uniform sampler2D uLed,uScreen;uniform float uCheer,uGlow;`+LIGHT+`
void main0();void main(){main0();int kk=int(vM.z+.5);if(uDark>0.&&(kk==1||kk==2||kk==3||kk==7||kk==9||kk==10))o.rgb*=1.-.96*uDark;}
void main0(){vec3 N=normalize(vN);vec3 a=vC;float r=vM.x,m=vM.y;int k=int(vM.z+.5);if(uSno>0.&&vW.y>2.2)a=mix(a,uV==0?vec3(.45,.49,.58):vec3(.82,.86,.93),uSno*smoothstep(.45,.80,N.y)*.9);
 if(!gl_FrontFacing)N=-N;
 if(k==1){ // seating bowl: the people are separate billboards
  vec2 f=vec2(fract(vU.x),fract(vU.y));float tread=smoothstep(.0,.03,f.y)*smoothstep(.50,.46,f.y);
  float seat=smoothstep(.06,.10,f.x)*smoothstep(.94,.90,f.x)*smoothstep(.30,.36,f.y)*smoothstep(.98,.92,f.y);
  vec3 sa=vec3(.050,.052,.060),sb=vec3(.035,.055,.150);if(uV==1){sa=vec3(.50,.38,.24);sb=vec3(.05,.40,.44);}else if(uV==2){sa=vec3(.22,.13,.07);sb=vec3(.42,.07,.05);}else if(uV==3){sa=vec3(.13,.17,.04);sb=vec3(.16,.19,.05);}else if(uV==4){sa=vec3(.09,.07,.075);sb=vec3(.42,.12,.03);}vec3 c=mix(sa,sb*(.6+.8*f.y),seat);float lod=smoothstep(.35,1.1,max(fwidth(vU.x),fwidth(vU.y)));c=mix(c,uV==0?vec3(.036,.044,.085):mix(sa,sb,.5),lod);
  float aisle=smoothstep(.02,.0,abs(fract(vU.x/42.)-.5)-.022);c=mix(c,vec3(.15,.15,.16)*(.6+.5*step(.5,fract(vU.y*2.))),aisle);o=vec4(c*vC.x*1.2,1.);return;}
 if(k==2){vec2 u=vec2(fract(vU.x+uT*.012),vU.y);vec3 c=pow(texture(uLed,u).rgb,vec3(2.2));vec2 g=fract(vU*vec2(5600.,26.));o=vec4(c*2.1*uGlow+.004,1.);return;}
 if(k==3){o=vec4(vC*vM.x,1.);return;}
 if(k==7){vec3 c=min(texture(uScreen,vU).rgb,vec3(1.4));vec2 g=abs(fract(vU*vec2(320.,180.))-.5);o=vec4(c*1.75*(1.-.25*smoothstep(.3,.5,max(g.x,g.y)))+.006,1.);return;}
 float sh=shadow(vW,N);float w=0.;
 if(k==4){ // willow
  float g=texture(uNoise,vec2(vL.x*2.4,vL.y*.12)).r;float ln=sin((vL.x+g*.012)*620.)*.5+.5;a=mix(vec3(.62,.43,.25),vec3(.74,.56,.35),g)*(1.-.16*ln*ln);
  float face=step(.5,vN.x*0.+abs(vU.x));
  float y=vL.y;float st=step(-.33,y)*step(y,-.17);vec3 stc=mix(vec3(.45,.035,.02),vec3(.85,.78,.65),step(.5,fract((y+vL.x*1.4)*22.))*step(-.20,y)+0.);
  a=mix(a,stc,st*step(abs(vL.x),.045));float mk=texture(uNoise,vL.xy*5.).b;a=mix(a,vec3(.38,.08,.05),smoothstep(.62,.72,mk)*step(y,-.4)*.35);r=.42;}
 if(k==5){float s=abs(vL.x)*28.;float seam=smoothstep(.12,.08,s);float st=seam*step(.45,fract(atan(vL.y,vL.z)*13.));a=mix(a,vec3(.82,.78,.68),st*.9);r=.28;}
 if(k==12){ // netting: thin cord on a 9 cm diamond, some of it gone, and it melts away right in front of the camera
  vec2 q=vec2(vU.x+vU.y,vU.x-vU.y)*8.;vec2 fw=fwidth(q);float lw=.07;vec2 e=abs(fract(q)-.5);float l=max(smoothstep(.5-lw-fw.x,.5-lw+fw.x*.5,e.x),smoothstep(.5-lw-fw.y,.5-lw+fw.y*.5,e.y));float cov=mix(l,.26,smoothstep(.30,.75,max(fw.x,fw.y)));float hole=smoothstep(.74,.76,texture(uNoise,vU*.21).r);float dd=distance(uEye,vW);cov*=(1.-hole)*smoothstep(1.7,4.2,dd);if(cov<fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*.85+.08)discard;r=.9;}
 if(k==6){float g=texture(uNoise,vW.xz*.11).r;a*=.7+.6*g;}
 if(k==8){vec2 q=vec2(vU.x,vW.y*.45);float n0=texture(uNoise,q*vec2(.37,.6)).r,n1=texture(uNoise,q*vec2(2.7,3.1)).g,st=texture(uNoise,vec2(q.x*3.1,q.y*.12)).b;float jx=abs(fract(q.x)-.5),jy=abs(fract(vW.y*.9)-.5);a*=.62+.42*n0+.22*n1;a*=1.-.45*smoothstep(.45,.9,st)*smoothstep(.2,.9,vU.y*.0+.7);a*=1.-.55*smoothstep(.485,.497,jx);a*=1.-.22*smoothstep(.475,.495,jy);a*=.62+.38*smoothstep(0.,1.1,vW.y);r=.85;}
 if(k==11){ // painted plaster that has seen many monsoons: patches gone, bricks showing, streaks from the roof, dirt at the bottom
  vec2 q=vec2(vW.z,vW.y);float n0=texture(uNoise,q*.055).r,n1=texture(uNoise,q*.31).g,n2=texture(uNoise,q*1.9).b,n3=texture(uNoise,q*vec2(5.1,4.3)).r;float gone=smoothstep(.60,.635,n0*.55+n1*.45+(.12-.05*vW.y));float edge=smoothstep(.56,.60,n0*.55+n1*.45+(.12-.05*vW.y))-gone;
  vec3 pl=vec3(.40,.36,.30)*(.75+.5*n2);float deep=smoothstep(.70,.72,n1*.6+n0*.4+(.10-.05*vW.y));vec2 b=q*vec2(4.2,11.);b.x+=.5*mod(floor(b.y),2.);vec2 bf=abs(fract(b)-.5);float mort=max(smoothstep(.44,.48,bf.x),smoothstep(.36,.46,bf.y));vec3 br=mix(vec3(.34,.13,.075)*(.7+.6*h21(floor(b))),vec3(.40,.37,.32),mort);
  a*=.72+.42*n1+.16*(n2-.5);float st=texture(uNoise,vec2(q.x*1.7,q.y*.06)).g;a*=1.-.50*smoothstep(.50,.85,st)*smoothstep(1.5,6.2,vW.y);a=mix(a,a*.55,edge*.6);a=mix(a,mix(pl,br,deep),gone);a*=mix(vec3(.46,.40,.34),vec3(1.),smoothstep(-.1,1.25,vW.y+.5*(n1-.5)));
  N=bump(N,vW,n3*.5+n2*.8-gone*2.2-deep*(1.+1.5*mort),.0040);r=.88;}
 if(k==9){float fx=fract(vU.x);float post=smoothstep(.465,.48,abs(fx-.5));float rail=smoothstep(.10,.06,vU.y);vec3 V=normalize(uEye-vW);float f=pow(1.-max(dot(N,V),0.),3.);vec3 gs9=a*.5+sky(reflect(-V,N))*(.10+.5*f);float ref=smoothstep(.55,.7,texture(uNoise,vec2(vU.x*.21,vU.y*.4)).r);gs9*=.8+.5*ref;vec3 st_=lit(vec3(.42,.43,.45),N,vW,.35,.5,1.,sh,0.);o=vec4(mix(gs9,st_,max(post,rail)),1.);return;}
 if(k==10){vec2 q=vec2(vU.x,1.-vU.y);float cell=fract(q.x*.25),id=floor(q.x*.25);float door=step(.30,cell)*step(cell,.70)*step(q.y,.62);float box_=step(.06,cell)*step(cell,.94)*step(.70,q.y)*step(q.y,.93);float n0=texture(uNoise,vec2(q.x*.3,q.y)).r;a*=.7+.6*n0;a=mix(a,vec3(.012),door*.92);float on=step(.35,h21(vec2(id,3.)));vec3 glow=vec3(1.0,.74,.45)*(.35+.5*h21(vec2(id,7.)))*(.7+.5*texture(uNoise,vec2(q.x*1.7,q.y*3.)).g);vec3 c=lit(a,N,vW,.8,0.,.6,1.,0.)*.55;c+=door*vec3(.30,.20,.11)*smoothstep(.62,.2,q.y)*.5;c=mix(c,mix(vec3(.02,.03,.05),glow,on),box_*.9);o=vec4(c,1.);return;}
 vec3 c=lit(a,N,vW,r,m,1.,sh,w);o=vec4(c,1.);}`;
// ---------- turf
const MENSH=`uniform vec3 uMen[16];float menSh(vec2 p){float k=1.;for(int i=0;i<16;i++){vec2 q=p-uMen[i].xy;if(dot(q,q)<4.6&&uMen[i].z>0.){float c0=.42*exp(-dot(q,q)*7.);if(uV>0){vec2 sd=normalize(vec2(.62,-.50));float al=dot(q,sd),ac=dot(q,vec2(-sd.y,sd.x));float t_=clamp(al/1.75,0.,1.);float wd=mix(.17,.24,t_)-.06*smoothstep(.75,1.,t_);c0+=.62*smoothstep(wd+.12,wd-.08,abs(ac))*smoothstep(-.12,.10,al)*smoothstep(1.95,1.6,al);}else for(int j=0;j<4;j++){vec2 d=j==0?vec2(.62,-.50):j==1?vec2(-.66,-.52):j==2?vec2(.55,.67):vec2(-.60,.61);float t=clamp(dot(q,d)*.95,0.,1.);vec2 e2=q-d*t*1.15;c0+=.17*(1.-t)*exp(-dot(e2,e2)*22.);}k*=1.-min(c0,.75);}}return k;}
`;
const VS_GND=`in vec3 aP;uniform mat4 uVP;out vec3 vW;void main(){vW=aP;gl_Position=uVP*vec4(aP,1.);}`;
const FS_GND=`in vec3 vW;out vec4 o;uniform vec4 uMark;uniform vec4 uBlob;uniform float uWr;uniform float uTp;uniform vec3 uBm[12];`+LIGHT+MENSH+`
vec2 h22(vec2 p){return vec2(h21(p),h21(p+41.7));}
// how far it is to the nearest border between two plates of dry earth
float plate(vec2 x,out float id){vec2 n=floor(x),f=x-n,mg,mr;float md=8.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(i,j),r=g+.12+.76*h22(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}id=h21(n+mg+7.);md=8.;for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){vec2 g=mg+vec2(i,j),r=g+.12+.76*h22(n+g)-f;vec2 e=r-mr;if(dot(e,e)>1e-4)md=min(md,dot(.5*(mr+r),normalize(e)));}return md;}
float ln(float d,float w){float f=fwidth(d);return 1.-smoothstep(w-f,w+f,abs(d));}
void main(){vec2 p=vW.xz;float dist=length(uEye-vW);vec2 c=p-vec2(0.,8.84);float R=length(c);
 vec3 n1=texture(uNoise,p*.021).rgb,n2=texture(uNoise,p*.17).rgb,n3=texture(uNoise,p*1.3).rgb,n4=texture(uNoise,p*vec2(7.,5.)).rgb;
 float det=exp(-dist*.05);
 float stripe=smoothstep(-.12,.12,sin(p.x*3.14159/4.6+.8));float st2=smoothstep(-.12,.12,sin(p.y*3.14159/4.6));
 vec3 g=mix(vec3(.034,.094,.013),vec3(.072,.158,.022),mix(stripe,st2,.22));g*=1.+.22*(stripe-.5)*clamp(normalize(uEye-vW).z*1.6,-1.,1.);
 g*=.88+.24*n1.r;g*=.90+.20*n2.g;g*=mix(1.,.74+.52*n3.r,.3+.5*det);g*=mix(1.,.55+.9*n4.g,det);g=mix(g,vec3(.125,.150,.045),smoothstep(.62,.85,n2.b)*.10);
 // blades: fine streaks that lean with the mowing, seen only close up
 {float nr=exp(-dist*.085);vec2 bp=p*mat2(.93,.37,-.37,.93);float b1=texture(uNoise,bp*vec2(17.,3.4)).r,b2=texture(uNoise,bp.yx*vec2(23.,4.1)+.3).g;float bl=mix(b1,b2,stripe);g*=mix(1.,.38+1.28*bl,nr);g+=vec3(.05,.075,.012)*smoothstep(.68,.92,bl)*nr;}
 
 if(uV==4){vec3 m1=mix(vec3(.29,.095,.040),vec3(.42,.155,.068),mix(stripe,st2,.32));m1*=.78+.44*n1.r;m1*=.82+.36*n2.g;m1*=mix(1.,.6+.8*n3.r,.3+.5*det);g=m1;}
 if(uV==5){vec3 m1=mix(vec3(.255,.225,.185),vec3(.345,.305,.250),n1.r);m1*=.80+.40*n2.g;m1*=mix(1.,.72+.55*n4.g,.35+.65*det);float cr0=texture(uNoise,p*vec2(.33,.21)+n3.rg*.03).b;m1*=1.-.45*smoothstep(.012,.0,abs(cr0-.5));float pt=smoothstep(.62,.66,texture(uNoise,p*.043+.31).g);m1=mix(m1,vec3(.115,.112,.110)*(.8+.5*n4.r),pt*.8);m1*=1.-.35*smoothstep(3.6,5.1,abs(p.x));m1=mix(m1,vec3(.30,.24,.17),smoothstep(.55,.8,n2.r)*.35);{vec2 pq=p*vec2(1.35,1.05);pq.x+=.5*mod(floor(pq.y),2.);vec2 pf=abs(fract(pq)-.5);float jn=max(smoothstep(.455,.49,pf.x),smoothstep(.455,.49,pf.y))*(1.-smoothstep(.05,.35,max(fwidth(pq.x),fwidth(pq.y))));float id=h21(floor(pq));m1=mix(vec3(.23,.185,.150),vec3(.31,.255,.205),id)*(.78+.30*n1.r+.18*n4.g);m1=mix(m1,m1*vec3(1.10,.88,.80),step(.80,fract(id*7.3))*.8);m1*=1.-.50*jn;m1*=1.-.30*smoothstep(3.7,5.1,abs(p.x));m1*=.80;}float st5=smoothstep(.10,-.10,max(abs(p.x)-1.45,abs(p.y-8.84)-11.4)+(n3.g-.5)*.22);m1=mix(m1,vec3(.33,.205,.115)*(.82+.24*n2.g+.12*n4.g),st5*.94);g=m1;}
 if(uV==6){vec3 m1=mix(vec3(.30,.205,.120),vec3(.42,.30,.18),n1.r);m1*=.80+.40*n2.g;m1*=mix(1.,.72+.55*n4.g,.35+.65*det);float gr6=smoothstep(.46,.62,texture(uNoise,p*.033+.2).g*.6+n2.r*.4+.10*smoothstep(4.,16.,abs(p.x)));g=mix(m1,g*vec3(1.35,1.05,.9),gr6*.85);g=mix(g,vec3(.45,.43,.36),smoothstep(.70,.86,n3.r)*gr6*.30);}
 float rough=.9;vec3 N=vec3(0.,1.,0.);float h=(n4.g*.018+n3.r*.03);
 float square=uV==5?0.:smoothstep(.4,-.4,max(abs(p.x)-10.5,abs(p.y-8.84)-13.));g=mix(g,g*vec3(1.16,1.08,1.0),square*.7);
 float e=(n3.g-.5)*.16+(n2.r-.5)*.10;float pit=smoothstep(.07,-.07,max(abs(p.x)-1.56,abs(p.y-8.84)-11.7)+e*.55);if(uV==5)pit=0.;
 if(pit>0.){vec3 d=mix(vec3(.335,.165,.058),vec3(.440,.240,.092),n2.g);d*=.80+.4*n3.r;d*=mix(1.,.72+.56*n4.r,det);
  float cr=texture(uNoise,p*vec2(.62,.45)+n3.rg*.06).b;float ck=smoothstep(.014+.020*uWr,.0,abs(cr-.5))*(.26+.20*uWr)*smoothstep(.35-.30*uWr,.65-.30*uWr,n1.g+.1);d*=1.-ck*(.4+.6*det);
  d=mix(d,vec3(.34,.30,.10),smoothstep(.5,.78,n2.r)*.16);{float rl=texture(uNoise,vec2(p.x*1.9,p.y*.045)).r;d*=.86+.28*rl;float dn=smoothstep(.5,.0,abs(p.y-6.5)/5.)*smoothstep(.55,.75,texture(uNoise,p*vec2(1.7,.9)).g);d*=1.-.22*dn;float sp=smoothstep(.80,.90,texture(uNoise,p*3.7).b);d=mix(d,vec3(.17,.12,.07),sp*.35*det);}
  float foot=exp(-dot((p-vec2(.25,.3))*vec2(1.6,1.1),(p-vec2(.25,.3))*vec2(1.6,1.1)))+exp(-dot((p-vec2(.2,17.))*vec2(1.6,.9),(p-vec2(.2,17.))*vec2(1.6,.9)));
  d=mix(d,vec3(.34,.185,.075)*(.7+.6*n3.r),foot*(.30+.40*uWr));{float dg=smoothstep(.52-.30*uWr,.74,n4.b*.40+foot*.62*uWr+n3.g*.25);d=mix(d,vec3(.20,.105,.045)*(.7+.6*n4.r),dg*min(1.,foot*2.4)*uWr*.95);d=mix(d,vec3(.52,.36,.20)*(.85+.3*n3.r),uWr*.34*smoothstep(.30,.75,n2.r+.25*n3.b));for(int i=0;i<12;i++)if(uBm[i].z>0.){vec2 b=(p-uBm[i].xy)*vec2(13.,5.5);b+=.7*(n4.rg-.5);float e2=dot(b,b);d=mix(d,vec3(.17,.075,.035),exp(-e2*1.4)*.80);d=mix(d,vec3(.56,.38,.20),exp(-pow(sqrt(e2)-1.25,2.)*7.)*.30);}}
  if(uTp>0.){/* a Test match: green and damp on the first day, pale and cracked on the last */float w=clamp((uTp-1.)/4.,0.,1.),in_=smoothstep(1.50,1.05,abs(p.x));
   d=mix(vec3(.245,.175,.070),vec3(.330,.215,.098),n2.g*.6+n3.r*.4);d=mix(d,mix(vec3(.300,.195,.100),vec3(.390,.265,.145),n2.g*.55+n3.r*.45),smoothstep(0.,.9,w));d*=.90+.20*n3.r;d*=mix(1.,.84+.32*n4.r,det);d*=.93+.14*texture(uNoise,vec2(p.x*1.9,p.y*.045)).r;
   /* the grass that was left on it, a little less every day */float gs=smoothstep(.62,.30,n3.g*.5+n2.r*.5+.62*w-.22);d=mix(d,vec3(.145,.190,.040)*(.75+.5*n4.g),gs*(.62-.5*w));
   /* rolled shine down the middle */d=mix(d,d*1.10+vec3(.015),in_*(.5+.5*w)*.6);
   if(w>.2){float id,c2=smoothstep(.2,1.,w);vec2 q=p*vec2(1.95,1.25)+(n2.rg-.5)*.42+(n3.rg-.5)*.16;float e1=plate(q,id);float wd=mix(.002,.015,c2*c2)*(.4+1.2*n2.b);float f1=fwidth(e1);float cr1=(1.-smoothstep(wd,wd+f1+.008,e1))*smoothstep(1.05-.70*c2,1.3-.70*c2,id+.45*n1.g+.2)*(.35+.65*c2);float lip=(1.-smoothstep(wd,wd+.07,e1))*c2;
    d*=1.+(id-.5)*.13*c2;d=mix(d,d*1.16,lip*.55*(1.-cr1));d=mix(d,vec3(.125,.070,.032),cr1*(.55+.35*c2));h-=0.;ck=cr1;
    float id2,e2=plate(q*2.6+3.1,id2);d*=1.-.20*c2*(1.-smoothstep(.004,.02+fwidth(e2),e2))*step(.45,id2)*det;}
   /* the bowlers' feet: scuffed, pale and dusty, outside off stump at both ends */float ft=exp(-dot((p-vec2(.62,1.75))*vec2(2.1,.62),(p-vec2(.62,1.75))*vec2(2.1,.62)))+exp(-dot((p-vec2(-.62,1.75))*vec2(2.6,.75),(p-vec2(-.62,1.75))*vec2(2.6,.75)))*.7+exp(-dot((p-vec2(.62,15.9))*vec2(2.1,.62),(p-vec2(.62,15.9))*vec2(2.1,.62)))+exp(-dot((p-vec2(-.62,15.9))*vec2(2.6,.75),(p-vec2(-.62,15.9))*vec2(2.6,.75)))*.7;
   ft*=w*smoothstep(.20,.62,n3.b*.55+n4.g*.25+ft*.35);d=mix(d,vec3(.50,.37,.22)*(.70+.50*n4.r),ft*.85);d=mix(d,vec3(.19,.115,.055),ft*smoothstep(.48,.66,n4.b)*.70);
   /* dust */d=mix(d,vec3(.46,.335,.20),w*w*.35*smoothstep(.35,.75,n2.r));}
  if(uV>0&&uV!=4)d*=vec3(.80,.78,.92);if(uV==4)d*=vec3(1.05,.98,1.12);g=mix(g,d,pit);rough=mix(rough,.78,pit);h=mix(h,n4.r*.006+n3.r*.01-ck*.01,pit);}
 float wear=.86+.14*smoothstep(.3,.55,n3.b);
 float cl=0.;cl=max(cl,ln(p.y,.025)*step(abs(p.x),1.83));cl=max(cl,ln(p.y+1.22,.025)*step(abs(p.x),1.32));cl=max(cl,ln(abs(p.x)-1.32,.025)*step(p.y,.0)*step(-2.44,p.y));
 float q=17.68-p.y;cl=max(cl,ln(q,.025)*step(abs(p.x),1.83));cl=max(cl,ln(q+1.22,.025)*step(abs(p.x),1.32));cl=max(cl,ln(abs(p.x)-1.32,.025)*step(q,0.)*step(-2.44,q));
 g=mix(g,vec3(.80,.79,.75),cl*wear);
 float rd=length(vec2(p.x,p.y-clamp(p.y,-1.22,18.9)))-27.43;if(uV<5)g=mix(g,vec3(.82),ln(rd,.055)*.92);
 if(uV<5)g=mix(g,g*vec3(.62,.66,.7),smoothstep(66.,66.6,R));
 float fg=.0016;vec3 fc=vec3(.16,.15,.21);if(uV>0){vec3 og=g;float out_=smoothstep(69.,72.,R+n2.r*2.),nn=n1.r*.6+n2.g*.4;fc=sky(vec3(0.,.02,1.));fg=.0022;
  if(uV==1){og=mix(vec3(.62,.49,.31),vec3(.74,.61,.41),nn)*(.8+.4*n3.r);float sh_=R-118.-14.*texture(uNoise,c*.0045).r-1.4*sin(uT*.7+n1.g*6.);vec3 w1=mix(vec3(.10,.55,.55),vec3(.012,.16,.34),smoothstep(0.,60.,sh_));w1*=.8+.5*texture(uNoise,p*.03+vec2(uT*.01,uT*.006)).r;w1+=.35*smoothstep(.62,.75,texture(uNoise,p*.05-vec2(uT*.012,0.)).g);og=mix(og*mix(1.,.62,smoothstep(-6.,0.,sh_)),w1,smoothstep(0.,.8,sh_));og=mix(og,vec3(.95),smoothstep(1.6,.2,abs(sh_-.8))*.85);fg=.0012;}
  else if(uV==2){og=mix(vec3(.06,.13,.035),vec3(.12,.19,.05),nn);og=mix(og,vec3(.80,.86,.93),smoothstep(.50,.60,n1.g+.0012*(R-90.)));}
  else if(uV==3){vec2 q=p*mat2(.96,.28,-.28,.96)/34.,ce=floor(q);float hh=h21(ce+3.7);vec3 cr1=hh<.3?vec3(.62,.46,.05):hh<.55?vec3(.13,.24,.05):hh<.78?vec3(.36,.22,.11):vec3(.52,.42,.17);og=cr1*(.75+.5*sin(q.x*34.*2.2)*.35)*(.7+.6*n2.r);vec2 fr=abs(fract(q)-.5);og=mix(og,vec3(.10,.15,.04),smoothstep(.47,.49,max(fr.x,fr.y)));og=mix(mix(vec3(.40,.27,.15),vec3(.50,.35,.20),nn),og,smoothstep(100.,112.,R));g*=vec3(1.18,1.0,.85);fg=.0030;}
  else if(uV==5){og=g;fg=.0012;}
  else if(uV==6){og=g;fg=.0075;}
  else{og=mix(vec3(.34,.115,.050),vec3(.50,.19,.085),nn)*(.7+.6*n3.r);float cr2=texture(uNoise,p*.012).b;og*=1.-.5*smoothstep(.02,.0,abs(cr2-.62));fg=.0034;}
  g=mix(g,og,out_);N=normalize(N);}
 if(uV==5&&uWet>.1){float pd=smoothstep(.50,.60,texture(uNoise,p*.061+.17).r+.12*n2.r)*smoothstep(.1,.6,uWet);rough=mix(rough,mix(.42,.06,pd),smoothstep(.1,.6,uWet));g*=mix(1.,.52,smoothstep(.1,.6,uWet));h*=1.-pd;float rp=sin(length(fract(p*1.3+vec2(h21(floor(p*1.3)),0.))-.5)*60.-uT*14.)*.0016*pd*smoothstep(.55,.9,uWet);h+=rp;}
 if(uSno>0.){float s6=uSno*smoothstep(.30,.52,n1.r*.45+n2.g*.35+n3.r*.20+.10*uSno)*(1.-.88*pit);g=mix(g,(uV==0?vec3(.42,.46,.56):vec3(.64,.68,.77))*(.84+.24*n3.r),s6*.92);h=mix(h,n3.r*.02+n4.g*.006,s6);}
 N=bump(N,vW,h,mix(.2,1.,det)*.9);
 float sh=shadow(vW,vec3(0.,1.,0.));
 vec3 V=normalize(uEye-vW);vec3 col=lit(g,N,vW,rough,0.,.95,sh,.15);
 col+=g*pow(1.-max(V.y,0.),4.)*.30*(1.-pit);
 col*=menSh(p);
 col*=1.-uBlob.w*exp(-dot(p-uBlob.xy,p-uBlob.xy)*uBlob.z);
 if(uMark.w>0.){/* the low camera sees a far mark small and flat, so it grows with the distance */vec2 m=(p-uMark.xy)*vec2(1.,.46)/(1.22*(1.+uMark.z)*(1.+.055*max(0.,distance(uEye.xz,uMark.xy)-6.)));float d=length(m);float edge=max(ln(d-.20,.050),smoothstep(.095,.075,d)),ring=max(max(ln(d-.20,.030),smoothstep(.070,.050,d)),ln(d-.20*fract(uT*1.3),.012)*.7);float w8=min(1.,uMark.w*1.6);col=mix(col,vec3(1.5),clamp(edge,0.,1.)*w8*.85);col=mix(col,uV==5?vec3(.80,.004,.018):vec3(1.35,.012,.02),clamp(ring,0.,1.)*w8);}
 col=mix(col,fc,1.-exp(-dist*fg));
 col+=sky(vec3(0.,.25,1.))*pow(1.-max(V.y,0.),3.)*uWet*.22;
 o=vec4(col,1.);}`;
// real blades of grass around the camera, on phones and computers that can draw them
const VS_GR=`uniform mat4 uVP;uniform vec4 uC;uniform float uH;out vec3 vC;`+LIGHT.replace(/vec3 bump[\s\S]*?\}\n/,'').replace('float h21','float h21')+MENSH+`
void main(){int N=int(uC.w);ivec2 c=ivec2(gl_InstanceID%N,gl_InstanceID/N)-N/2;const float S=.05;vec2 cell=floor(uC.xy/S)+vec2(c);float r1=h21(cell),r2=h21(cell+71.3),r3=h21(cell+19.7);
 int b=gl_VertexID/3,v=gl_VertexID%3;float bf=float(b),a=(r1+bf*.27+r2*.5)*6.2832;vec2 off=vec2(cos(a*3.7+bf),sin(a*2.9+bf*2.))*S*.62;vec2 p=(cell+.5)*S+(vec2(r2,r3)-.5)*S+off;
 vec3 n1=textureLod(uNoise,p*.021,0.).rgb,n2=textureLod(uNoise,p*.17,0.).rgb,n3=textureLod(uNoise,p*1.3,1.).rgb;float d=length(p-uC.xy)/(float(N)*S*.5);
 float e=(n3.g-.5)*.16+(n2.r-.5)*.10,pit=smoothstep(.07,-.07,max(abs(p.x)-1.56,abs(p.y-8.84)-11.7)+e*.55);
 float h=uH*(.62+.76*fract(r3*7.+bf*.31))*(1.-smoothstep(.62,.98,d))*step(pit,.35+.3*r1)*(1.-.45*smoothstep(.4,-.4,max(abs(p.x)-10.5,abs(p.y-8.84)-13.)));
 if(h<.002){gl_Position=vec4(2.,2.,2.,1.);vC=vec3(0.);return;}
 float stripe=smoothstep(-.12,.12,sin(p.x*3.14159/4.6+.8)),st2=smoothstep(-.12,.12,sin(p.y*3.14159/4.6));
 vec3 g=mix(vec3(.034,.094,.013),vec3(.072,.158,.022),mix(stripe,st2,.22));vec3 P=vec3(p.x,0.,p.y);g*=1.+.22*(stripe-.5)*clamp(normalize(uEye-P).z*1.6,-1.,1.);
 g*=.88+.24*n1.r;g*=.90+.20*n2.g;g*=.85+.35*fract(r1*13.+bf*.37);g=mix(g,vec3(.135,.140,.045),step(.90,fract(r2*9.+bf*.23))*.55);
 float rd=length(vec2(p.x,p.y-clamp(p.y,-1.22,18.9)))-27.43;g=mix(g,vec3(.62),step(abs(rd),.05));
 vec2 dir=vec2(cos(a),sin(a));float wd=.0024+.0014*r2;float lean=(.35+.5*r3)*h;vec2 mow=vec2(0.,stripe>.5?.4:-.4)*h;float wind=sin(uT*1.9+p.x*.9+p.y*.6)*.12*h;
 vec3 pos=P;if(v==0)pos.xz+=vec2(-dir.y,dir.x)*wd;else if(v==1)pos.xz-=vec2(-dir.y,dir.x)*wd;else pos+=vec3(dir.x*lean+mow.x+wind,h,dir.y*lean+mow.y);
 float up=v==2?1.:0.;vec3 Nn=normalize(vec3(dir.x*.35*up,1.,dir.y*.35*up));vec3 col=lit(g,Nn,P,.62,0.,1.,shadow(P,vec3(0.,1.,0.)),.35)*menSh(p);
 vec3 V=normalize(uEye-P);col+=g*pow(max(dot(-V,L0),0.),3.)*1.2*up;col*=mix(.50,1.42,up);vC=col;gl_Position=uVP*vec4(pos,1.);}`;
const FS_GR=`in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}`;
const VS_FULL=`out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,.99999,1.);}`;
const FS_SKY=`in vec2 vU;out vec4 o;uniform mat4 uInv;`+LIGHT+`void main(){vec4 q=uInv*vec4(vU*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye);vec3 c=sky(d)*(1.-.80*uDark);
 if(uV>0){float hl=length(d.xz),e=d.y/max(hl,1e-3),az=atan(d.x,d.z)/6.2831853;vec3 hz=sky(vec3(0.,.02,1.));
  if(d.y>.02&&uV!=4){vec2 p=d.xz/(d.y+.16);float n=textureLod(uNoise,p*.07+uT*.0008,0.).r*.6+textureLod(uNoise,p*.2+vec2(.3,.1),0.).g*.3+textureLod(uNoise,p*.55,0.).b*.14;c=mix(c,uV==3?vec3(1.35,.95,.66):vec3(1.25),smoothstep(.50,.72,n)*smoothstep(.03,.20,d.y)*.75);}
  #define NZ(x,R_) (textureLod(uNoise,vec2((x)*3.,R_),0.).r*.55+textureLod(uNoise,vec2((x)*8.,(R_)+.37),0.).g*.29+textureLod(uNoise,vec2((x)*23.,(R_)+.71),0.).b*.16)
  if(uV==2){float n=NZ(az,.13),h=.035+.95*max(0.,n-.40);h+=.018*(textureLod(uNoise,vec2(az*42.,.3),0.).r-.5);float a=smoothstep(h+.0015,h-.0015,e);
   // slopes: creases run down from the summits, one side of each in shadow
   vec2 q=vec2(az*26.+e*1.7,e*3.2);float w1=textureLod(uNoise,q,0.).r,w2=textureLod(uNoise,q+vec2(.020,.006),0.).r,w3=textureLod(uNoise,q*2.7,0.).g,w4=textureLod(uNoise,q*2.7+vec2(.02,.01),0.).g;float lum=clamp(.66+(w1-w2)*3.2+(w3-w4)*1.5,.30,1.12);
   float snow=smoothstep(-.02,.05,e-.42*h-.03+.10*(w3-.5)+.05*(w1-.5));vec3 r=mix(vec3(.16,.185,.26),vec3(.98,1.02,1.12),snow)*mix(vec3(.55,.66,.92),vec3(1.05,1.0,.94),smoothstep(.45,.95,lum))*lum;c=mix(c,mix(r,hz,.10),a);
   float h2=.018+.16*max(0.,NZ(az+.37,.55)-.36)+.007*abs(sin(az*1400.))*(.4+textureLod(uNoise,vec2(az*60.,.2),0.).r);c=mix(c,mix(vec3(.018,.060,.045),hz,.12),smoothstep(h2+.001,h2-.001,e));}
  if(uV==3){float h=.018+.06*max(0.,NZ(az,.4)-.30)+.010*textureLod(uNoise,vec2(az*70.,.2),0.).g;c=mix(c,mix(vec3(.09,.12,.04),hz,.42),smoothstep(h+.001,h-.001,e));vec3 sd=normalize(vec3(-.30,.13,.95));float s=dot(vec3(d.x,d.y,abs(d.z)),sd);c+=vec3(1.5,.85,.35)*pow(max(s,0.),60.)*.5+vec3(6.,4.4,2.6)*smoothstep(.9988,.9992,s);}
  if(uV==6){float h6=.030+.045*NZ(az,.4)+.012*textureLod(uNoise,vec2(az*60.,.2),0.).g;c=mix(c,mix(vec3(.16,.19,.12),hz,.62),smoothstep(h6+.003,h6-.003,e));vec3 s6=normalize(vec3(-.42,.12,.90));float s=dot(d,s6);c+=vec3(1.2,.62,.24)*pow(max(s,0.),40.)*.7+vec3(7.,4.6,2.4)*smoothstep(.9986,.9992,s);}
  if(uV==1){c=mix(c,vec3(.05,.30,.46),smoothstep(.004,.0,e));}
  if(uV==4){vec3 dm=vec3(d.x,d.y,abs(d.z));vec2 sp=d.xz/max(d.y,.05)*26.;float st=step(.985,h21(floor(sp)))*smoothstep(.34,.0,length(fract(sp)-.5));c+=vec3(1.1)*st*smoothstep(.12,.45,d.y);
   for(int i=0;i<2;i++){vec3 mo=normalize(i==0?vec3(-.045,.185,.95):vec3(.10,.245,.94));float rr_=i==0?.040:.020;vec3 up=vec3(0.,1.,0.),rx=normalize(cross(up,mo)),ry=cross(mo,rx);vec2 u=vec2(dot(dm,rx),dot(dm,ry))/rr_;u*=vec2(1.,1.12);float r2=dot(u,u);if(dot(dm,mo)>0.&&r2<1.15){vec3 n=vec3(u,sqrt(max(0.,1.-r2)));float cr=textureLod(uNoise,u*.16+float(i)*.4,0.).r;c=mix(c,vec3(1.15,.92,.74)*(.25+.95*max(0.,dot(n,normalize(vec3(-.5,.5,.7)))))*(.6+.75*cr),smoothstep(1.08,.95,r2));}}
   for(int i=0;i<2;i++){float n=NZ(az+float(i)*.31,i==0?.23:.61),h=i==0?.030+.085*smoothstep(.47,.53,n)+.06*max(0.,n-.5):.012+.10*max(0.,n-.38);float st2_=textureLod(uNoise,vec2(az*14.,e*46.),0.).r;vec3 r=(i==0?vec3(.30,.10,.055):vec3(.20,.060,.034))*(.62+.8*st2_);c=mix(c,mix(r,hz,i==0?.30:.10),smoothstep(h+.0012,h-.0012,e));}}
  o=vec4(c,1.);return;}
 if(d.y>.02){vec2 p=d.xz/(d.y+.18);float n=texture(uNoise,p*.09+uT*.0006).r*.6+texture(uNoise,p*.23+vec2(.3,.1)).g*.3+texture(uNoise,p*.6).b*.14;float k=smoothstep(.50,.78,n)*smoothstep(.02,.16,d.y);
 float az=max(0.,dot(normalize(d.xz),normalize(vec2(.75,.66))));c=mix(c,mix(vec3(.16,.14,.22),vec3(1.0,.42,.25),az*az)*mix(1.,.45,d.y),k*.6);}o=vec4(c,1.);}`;
const VS_CR=`layout(location=0) in vec2 aP;layout(location=1) in vec4 aI;layout(location=2) in vec4 aR;uniform mat4 uVP;uniform vec3 uC;uniform float uT,uCheer,uSt;uniform vec4 uWv,uHt;out vec2 vU;out vec3 vT;out float vV;
void main(){vV=aP.y;float h=aR.x,g=aR.y;float up=step(1.-uCheer*.92,g);float s=uT*(1.6+h*1.4)+h*37.;float row=up>0.?2.+step(.5,fract(s*1.3)):step(.72,fract(s*.23+h*5.))*step(.5,fract(s*2.2));
 if(up<.5&&uWv.z>g)row=uWv.w>.5?step(.5,fract(uT*1.7+h*.08)):step(.5,fract(uT*(3.1+h*1.3)+h*9.));if(uSt>.5){row=0.;up=0.;}
 {float da=atan(aI.x,aI.z-uC.z)-uWv.x;da=abs(atan(sin(da),cos(da)));float wv=uWv.y*smoothstep(.46,.10,da+.12*(h-.5));if(wv>.35+.25*g){up=1.;row=2.;}float dh=length(aI.xyz-uHt.xyz);if(uHt.w>0.&&dh<4.+7.*min(1.,uHt.w)&&g<uHt.w*1.6){up=1.;row=2.+step(.6,fract(s*1.7));}}
 vec2 q=aP;vec3 d=normalize(vec3(uC.x-aI.x,0.,uC.z-aI.z));vec3 r=vec3(d.z,0.,-d.x)*(aR.z>.5?1.:-1.);
 float hop=up*max(0.,sin(s*7.))*.16;vec3 p=aI.xyz+r*q.x*1.5*aI.w+vec3(0.,(q.y*2.25-.06)*aI.w+hop,0.)+d*.1;
 float sc=floor(atan(aI.x,aI.z-uC.z)*3.2+aI.y*.045),hs=fract(sin(sc*12.99+3.1)*437.5);float col=hs<.46?floor(h*6.999):hs<.80?7.+floor(h*5.999):floor(h*15.999);vU=vec2((col+.5+q.x*.98)/16.,(3.-row+q.y)/4.);float k1=fract(aR.y*17.3),k2=fract(aR.z*31.7);vT=mix(.78,1.22,aR.w)*mix(vec3(1.),vec3(.86+.30*k1,.88+.24*k2,.84+.32*fract(k1+k2)),.6);vT*=mix(1.,.74,smoothstep(20.,33.,aI.y));gl_Position=uVP*vec4(p,1.);}`;
const FS_CR=`in vec2 vU;in vec3 vT;in float vV;out vec4 o;uniform sampler2D uA;uniform float uB;void main(){vec4 t=texture(uA,vU);float a=clamp((t.a-.45)/max(fwidth(t.a),.001)+.5,0.,1.);if(a<.08)discard;vec3 c=min(t.rgb/max(t.a,.05),vec3(3.));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c*=mix(.30,1.10,smoothstep(.02,.46,vV));o=vec4(c*vT*uB,a);}`;
const VS_SPR=`in vec4 aP;in vec4 aC;in vec2 aU;uniform mat4 uVP;uniform vec3 uR,uUp;out vec4 vC;out vec2 vU;void main(){vec3 p=aP.xyz+(uR*aU.x+uUp*aU.y)*aP.w;vC=aC;vU=aU;gl_Position=uVP*vec4(p,1.);}`;
const FS_SPR=`in vec4 vC;in vec2 vU;out vec4 o;void main(){float d=length(vU);float a=exp(-d*d*4.5)*smoothstep(1.,.6,d);o=vec4(vC.rgb*a,a*vC.a);}`;
const FS_SHADOW=`void main(){}`;
const FS_DOWN=`in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;uniform float uTh;void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;vec4 q=texture(uA,vU+d*uPx);if(!any(isnan(q)))c+=min(q,vec4(40.));}c*=.25;if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-uTh,0.)/max(l,1e-3);}o=c;}`;
const FS_UP=`in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;uniform float uK;void main(){vec4 c=texture(uA,vU)*4.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(uA,vU+d*uPx)*2.;c+=texture(uA,vU+(i<2?vec2(d.x,0.)*1.:vec2(0.,d.x))*uPx*2.);}o=c/16.*uK;}`;
const FS_COC=`in vec2 vU;out vec4 o;uniform sampler2D uA,uDepth;uniform vec2 uPx,uDof;uniform float uFar;float coc(vec2 uv){float z=texture(uDepth,uv).r*2.-1.;float d=2.*.1*400./(400.+.1-z*(400.-.1));return max(clamp((abs(d-uDof.x)-uDof.x*.12)/d*uDof.y,0.,1.),smoothstep(38.,95.,d)*uFar);}void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;float k=coc(vU+d*uPx)+.0005;c+=vec4(min(texture(uA,vU+d*uPx).rgb,vec3(12.))*k,k);}o=c*.25;}`;
const FS_POST=`in vec2 vU;out vec4 o;uniform sampler2D uA,uBloom,uBlur,uDepth;uniform vec2 uDof;uniform vec3 uAir;uniform float uTime,uFlash,uPour,uStorm,uAsp,uAo,uTf,uDay;uniform vec2 uTx;float lz(vec2 uv){float z=texture(uDepth,uv).r*2.-1.;return 2.*.1*400./(400.+.1-z*(400.-.1));}float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}uniform float uFar;uniform vec4 uHz;uniform vec3 uNt;uniform mat4 uIv;uniform vec3 uEy;float coc(vec2 uv){float z=texture(uDepth,uv).r*2.-1.;float d=2.*.1*400./(400.+.1-z*(400.-.1));return max(clamp((abs(d-uDof.x)-uDof.x*.12)/d*uDof.y,0.,1.),smoothstep(38.,95.,d)*uFar);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uA,vU).rgb;
 if(uAo>0.){vec3 b=min(texture(uA,vU+vec2(uTx.x,0.)).rgb,8.)+min(texture(uA,vU-vec2(uTx.x,0.)).rgb,8.)+min(texture(uA,vU+vec2(0.,uTx.y)).rgb,8.)+min(texture(uA,vU-vec2(0.,uTx.y)).rgb,8.);vec3 cc=min(c,vec3(8.));c=max(c+clamp((cc-b*.25)*.55,-.12*cc-.01,.22*cc+.02),0.);
  float z0=lz(vU);if(z0<140.){float R0=z0<14.?.34:.34+.05*(z0-14.);float rp=clamp(R0/(z0*uTf*2.),.0025,.09);float an=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832,oc=0.;for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,t=an+float(i)*2.4;vec2 q=vec2(cos(t)/uAsp,sin(t))*rp*sqrt(f);float d=z0-lz(vU+q),d2=z0-lz(vU-q);float s=max(d,0.)+max(d2,0.);float e=d+d2;oc+=smoothstep(.02*R0*3.,.55*R0,e)*smoothstep(3.2*R0,1.0*R0,s);}c*=1.-.62*oc/10.;}}
 if(uDof.y>0.||uFar>0.){float k=coc(vU);vec4 b=texture(uBlur,vU);c=mix(c,b.rgb/max(b.a,1e-4),k);}
 if(uHz.w>0.){float zz=lz(vU);if(zz<390.)c=mix(c,uHz.rgb,1.-exp(-max(zz-18.,0.)*uHz.w));}
 vec3 bl=texture(uBloom,vU).rgb*mix(.125,.075,uDay);
 if(uNt.x>0.||uNt.y>0.){ // night over a ground that was made for the day: moonlight, a warm pool under the bulbs and mist close to the grass
  vec4 q=uIv*vec4(vU*2.-1.,texture(uDepth,vU).r*2.-1.,1.);vec3 P=q.xyz/q.w;float zz=lz(vU),l=dot(c,vec3(.25,.6,.15)),sk=step(385.,zz);
  vec2 a=abs(P.xz-vec2(0.,uNt.z))-vec2(uNt.z>20.?6.:9.5,uNt.z>20.?4.:13.);float e=length(max(a,0.)),po=exp(-e*e/70.)*(1.-sk);
  vec3 n=mix(vec3(l),c,.50)*mix(vec3(.145,.215,.39),vec3(.035,.060,.15),sk);n+=mix(vec3(l),c,.60)*vec3(.58,.40,.24)*po;
  c=mix(c,mix(n,c,smoothstep(5.,9.,l)),uNt.x);bl=mix(bl,bl*vec3(.34,.36,.48),uNt.x);
  vec3 d=P-uEy;float L=min(length(d),150.),y1=uEy.y+d.y/max(length(d),1e-3)*L,y0=uEy.y,h=.55,dn=abs(y1-y0)<.02?exp(-y0/h):h*(exp(-max(min(y0,y1),0.)/h)-exp(-max(y0,y1)/h))/abs(y1-y0);
  float w=.6+.55*vn(P.xz*.16+vec2(uTime*.06,0.))+.25*vn(P.xz*.5-vec2(0.,uTime*.10));float f=1.-exp(-L*dn*.030*w*uNt.y);
  c=mix(c,mix(vec3(.60,.64,.70),vec3(.105,.15,.26)+vec3(.20,.145,.08)*po,uNt.x),f*.85);}
 c+=bl;
 if(uPour>0.){if(uStorm>.5){vec2 p=vec2(vU.x*uAsp,vU.y)*3.;float n=vn(p*vec2(1.,2.2)+vec2(uTime*2.3,uTime*.2))*.5+vn(p*vec2(2.3,5.)+vec2(uTime*4.4,0.))*.3+vn(p*vec2(6.,14.)+vec2(uTime*9.,0.))*.2;c=mix(c,vec3(1.05,.44,.19)*(.55+.8*n),uPour*(.42+.55*n));}
  else{float s=0.;for(int i=0;i<4;i++){float k=1.+float(i)*.65;vec2 p=vec2(vU.x*uAsp+vU.y*.10,vU.y)*vec2(46.*k,1.15*k);float id=floor(p.x),r=hs(vec2(id,float(i)));float y=fract(p.y+uTime*(1.7+.5*r)+r*7.);float w=smoothstep(.5,.12,abs(fract(p.x)-.5)*1.5);s+=w*smoothstep(0.,.05,y)*smoothstep(.20,.06,y)*step(.35,r)/(1.+float(i)*.5);}c=mix(c,vec3(.34,.38,.44)*max(.5,dot(c,vec3(.8))),uPour*.22);c+=vec3(.50,.56,.66)*s*uPour*.55;}}
 if(uAir.y>0.){vec2 p=vec2(vU.x*uAsp,vU.y)*3.;float t=uAir.z,n=vn(p*vec2(1.,2.6)+vec2(mod(t*1.9,200.),t*.05))*.55+vn(p*vec2(2.4,7.)+vec2(mod(t*4.1,200.),0.))*.45;if(uStorm>.5)c=mix(c,vec3(.62,.33,.15)*(.6+.7*n),uAir.y*(.14+.22*n));else c=mix(c,vec3(.66,.58,.46)*max(.35,dot(c,vec3(.6))),uAir.y*.16*smoothstep(.45,.85,n));}
 if(uAir.x>0.){float s=0.;for(int i=0;i<4;i++){float k=1.+float(i)*.75;vec2 p=vec2(vU.x*uAsp,vU.y)*6.5*k;p.y+=uAir.z*(1.5+.35*float(i));p.x+=sin(uAir.z*.6+float(i)*2.+p.y*.35)*.35;vec2 id=floor(p);id.y=mod(id.y,997.);float r=hs(id+float(i)*17.),q=hs(id+31.+float(i)*7.);vec2 d=fract(p)-.5-vec2(r-.5,q-.5)*.62;s+=smoothstep(.085,.030,length(d))*step(.45,r)/(1.+float(i)*.30);}c=mix(c,vec3(.62,.66,.74)*max(.45,dot(c,vec3(.5))),uAir.x*.10);c+=vec3(.95,.98,1.05)*s*uAir.x*.85;}
c=aces(c*mix(.565,.52,uDay));{float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,1.24),0.);c=mix(c,c*c*(3.-2.*c),.30);c*=mix(vec3(.985,.995,1.02),vec3(1.02,1.0,.975),smoothstep(.1,.8,l));}
 vec2 q=vU-.5;c*=1.-dot(q,q)*.22;c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.9898,78.233)))*43758.5)-.5)*.016;o=vec4(c+uFlash,1.);}`;

// ---------- procedural mesh builder: 14 floats a vertex
class Geo{constructor(){this.v=[];this.i=[]}
  vert(p,n,c,m,u=[0,0]){this.v.push(...p,...n,...c,...m,...u);return this.v.length/14-1}
  grid(nu,nv,f){const b=this.v.length/14;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)this.vert(...f(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i;this.i.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}return this}
  lathe(pr,seg,M,c,m,flat){for(let k=0;k<pr.length-1;k++){const a=pr[k],b=pr[k+1],d=nrm([b[1]-a[1],-(b[0]-a[0]),0]);
    const pd=k&&!flat?nrm([pr[k][1]-pr[k-1][1],pr[k-1][0]-pr[k][0],0]):d,nd=k<pr.length-2&&!flat?nrm([pr[k+2][1]-b[1],b[0]-pr[k+2][0],0]):d;
    const na=nrm(add(d,pd)),nb=nrm(add(d,nd));this.grid(seg,1,(u,v)=>{const t=-u*2*PI,q=v?b:a,n=v?nb:na;return[mp(M,[q[0]*cos(t),q[1],q[0]*sin(t)]),nrm(md(M,[n[0]*cos(t),n[1],n[0]*sin(t)])),c,m,[u,v]]})}return this}
  box(w,h,d,M,c,m){for(const[n,a,b]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]])
    this.grid(1,1,(u,v)=>{const p=add(add(n,a,u*2-1),b,v*2-1);return[mp(M,[p[0]*w/2,p[1]*h/2,p[2]*d/2]),nrm(md(M,n)),c,m,[u,v]]});return this}
  tube(pts,r,seg,c,m,closed){const n=pts.length;let ref=[.12,.98,.1];this.grid(seg,n-1,(u,v)=>{const k=Math.round(v*(n-1)),a=pts[closed?(k-1+n-1)%(n-1):max(0,k-1)],b=pts[closed?(k+1)%(n-1):min(n-1,k+1)],t=nrm(sub(b,a));const x=nrm(cross(abs(dot(t,ref))>.95?[1,0,0]:ref,t)),y=cross(t,x),A=u*2*PI,q=add(mul(x,cos(A)),y,sin(A)),R=typeof r=='function'?r(v):r;return[add(pts[k],q,R),q,c,m,[u,v]]});return this}
  build(){const V=new Float32Array(this.v),n=V.length/14,I=n>65535?new Uint32Array(this.i):new Uint16Array(this.i),a=gl.createVertexArray();gl.bindVertexArray(a);buf(V);
    [[0,3,0],[1,3,3],[4,3,6],[5,3,9],[6,2,12]].forEach(([l,s,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,56,o*4)});buf(I,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
    return{a,n:I.length,t:n>65535?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}}}
const drawG=g=>{gl.bindVertexArray(g.a);gl.drawElements(gl.TRIANGLES,g.n,g.t,0)};
//@0.50.0
