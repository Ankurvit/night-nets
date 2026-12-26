'use strict';
// ---------- still models with a painted picture: houses, carts, neighbours and animals. Made in Meshy, packed by tools/bodies/conv_static.py, and fetched only when a ground needs them
const MD=(()=>{const M={},want={};
  const VSM=`in vec4 aP;in vec4 aN;in vec2 aT;uniform mat4 uVP,uModel;uniform vec3 uMn,uSz;uniform vec4 uLeg;out vec3 vW,vN;out vec2 vT;
void main(){vec3 p=uMn+aP.xyz*uSz;vec3 n=aN.xyz;if(uLeg.w>0.&&p.y<uLeg.y){float s=sign(p.x)*sign(p.z-uLeg.z),a=uLeg.x*(p.x<0.?1.:-1.)*(p.z<uLeg.z?-1.:1.)*smoothstep(uLeg.y,uLeg.y*.55,p.y);float c=cos(a),q=sin(a);vec2 d=vec2(p.y-uLeg.y,p.z-(p.z<uLeg.z?uLeg.z-uLeg.w:uLeg.z+uLeg.w));p.yz=vec2(uLeg.y+c*d.x-q*d.y,p.z-d.y+q*d.x+c*d.y);}vec4 w=uModel*vec4(p,1.);vW=w.xyz;vN=mat3(uModel)*n;vT=aT;gl_Position=uVP*w;}`;
  const FSM=`in vec3 vW,vN;in vec2 vT;out vec4 o;uniform sampler2D uTex;uniform vec4 uTone,uHue;`+LIGHT+`
vec3 hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g)),q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-6)),d/(q.x+1e-6),q.x);}
vec3 rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 t0=texture(uTex,vT).rgb;if(uHue.y>0.){vec3 h=hsv(t0);float dh=abs(fract(h.x-uHue.x+.5)-.5),k=smoothstep(uHue.y,uHue.y*.6,dh)*smoothstep(.12,.25,h.y);t0=mix(t0,rgb(vec3(fract(h.x+uHue.z),h.y*uHue.w,h.z)),k);}vec3 a=pow(t0,vec3(2.2));float l=dot(a,vec3(.3,.59,.11));a=max(mix(vec3(l),a,uTone.x),0.)*uTone.y;
 if(uSno>0.&&vW.y>2.2)a=mix(a,vec3(.82,.86,.93),uSno*smoothstep(.45,.80,N.y)*.9);
 float sh=shadow(vW,N);a*=mix(1.,.55+.45*smoothstep(0.,.9,vW.y),uTone.w);o=vec4(lit(a,N,vW,uTone.z,0.,1.,sh,.15),1.);}`;
  const P=prog(VSM,FSM,{aP:0,aN:1,aT:7}),PS_=prog(VSM,FS_SHADOW,{aP:0,aN:1,aT:7});
  function add(k){const m=window.GMOD&&GMOD[k];if(!m||M[k])return;const D=Uint8Array.from(atob(m.d),c=>c.charCodeAt(0)).buffer,n=m.n,a=gl.createVertexArray();gl.bindVertexArray(a);let o=0;const at=(l,T,s,f)=>{const v=new T(D,o,n*s);o+=v.byteLength;buf(v);gl.enableVertexAttribArray(l);f()};
    at(0,Uint16Array,4,()=>gl.vertexAttribPointer(0,4,gl.UNSIGNED_SHORT,true,0,0));at(1,Int8Array,4,()=>gl.vertexAttribPointer(1,4,gl.BYTE,true,0,0));at(7,Uint16Array,2,()=>gl.vertexAttribPointer(7,2,gl.UNSIGNED_SHORT,true,0,0));buf(new Uint16Array(D,o,m.t),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
    const r=M[k]={a,n:m.t,mn:m.mn,sz:m.sz,tex:null},im=new Image();delete m.d;return new Promise(ok=>{im.onload=()=>{r.tex=tex(0,0,im,{mip:1});ok()};im.onerror=()=>ok();im.src=m.i;m.i=''})}
  // two at a time, most important first. If one never comes, the old simple shape stays
  let q=[],busy=0;const next=()=>{while(busy<2&&q.length){const k=q.shift();busy++;const e=document.createElement('script');e.src='g_'+k+'.js?v='+VER;const end=()=>{busy--;want[k].ok();next()};e.onload=async()=>{try{await add(k)}catch(x){console.warn(x)}end()};e.onerror=end;document.head.append(e)}};
  const need=ks=>{for(const k of ks)if(!want[k]){const w=want[k]={};w.p=new Promise(r=>w.ok=r);q.push(k)}next();return Promise.all(ks.map(k=>want[k].p))};
  const has=k=>!window.NOMODEL&&!!(M[k]&&M[k].tex);
  // list: [name, where, {legs, tone}]
  function draw(VP,eye,list,sh){if(!list.length)return;const p=sh?PS_:P,u=use(p,VP,eye);for(const[k,m,o]of list){const r=M[k];if(!r||!r.tex)continue;gl.uniformMatrix4fv(u.uModel,false,m);gl.uniform3fv(u.uMn,r.mn);gl.uniform3fv(u.uSz,r.sz);gl.uniform4fv(u.uLeg,o&&o.leg||[0,0,0,0]);if(!sh){bindT(u.uTex,2,r.tex);gl.uniform4fv(u.uTone,o&&o.tone||[1.12,.92,.8,0]);gl.uniform4fv(u.uHue,o&&o.hue||[0,0,0,1])}gl.bindVertexArray(r.a);gl.drawElements(gl.TRIANGLES,r.n,gl.UNSIGNED_SHORT,0)}gl.bindVertexArray(null)}
  return{need,has,draw,M}})();
//@0.26.0
