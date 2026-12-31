'use strict';
// ===== الأشجار والنخيل (صور من الموديلات) مع ظلالها، وخامة الحشيش =====
// الأنواع: 0،1 نخيل — 2 صنوبر — 3،4 ورقية — 5،6 تنوب — 7 شجيرة
window.VEG=(()=>{
let prg=null,atlas=null,env=null;const queue=[];
function tex(unit,src,rep,ph){const t=gl.createTexture(),put=s=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  if(s)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(ph));
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
  const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a&&rep)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.activeTexture(gl.TEXTURE0);};
 put();const i=new Image();i.onload=()=>put(i);i.src=src;return t;}
atlas=tex(7,VEG_ATLAS,false,[0,0,0,0]);tex(8,VEG_GRASS,true,[38,55,20,255]);
// كل شجرة: لوحتين متقاطعتين + ظل على الأرض بشكلها
function build(list){const n=list.length,c=new Float32Array(n*12*10),s=new Float32Array(n*6*10);let i=0,j=0;
 const quad=(a,at,x,y,z,w,h,k,mode)=>{const u0=(k%4)*.25+.002,u1=u0+.246,v0=(k>>2)*.5+.002,v1=v0+.496;
  for(const[cx,cy]of[[-.5,0],[.5,0],[.5,1],[-.5,0],[.5,1],[-.5,1]]){a.set([x,y,z,cx,cy,w,h,cx<0?u0:u1,cy?v0:v1,mode],at);at+=10;}return at;};
 for(const[x,y,z,h,k]of list){const w=h*VEG_ASP[k],r=Math.abs(Math.sin(x*12.9898+z*78.233))*3.14159;
  i=quad(c,i,x,y,z,w,h,k,r);i=quad(c,i,x,y,z,w,h,k,r+1.5708);j=quad(s,j,x,y,z,w,h,k,-1);}
 const vao=d=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);
  for(const[a,m,o]of[[0,3,0],[1,2,12],[2,2,20],[3,2,28],[4,1,36]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,m,gl.FLOAT,false,40,o);}gl.bindVertexArray(null);return{v,b,n:d.length/10};};
 return{c:vao(c),s:vao(s)};}
// إضافة شجرة لقطعة من العالم (تُجمع مع مجسم القطعة وتُمسح معه)
function put(b,x,y,z,h,k){if(!b.n)b.tri([x,y,z],[x,y,z],[x,y,z],[0,0,0],0);(b.veg||(b.veg=[])).push([x,y,z,h,k]);}
const mesh0=Builder.prototype.mesh;Builder.prototype.mesh=function(){const m=mesh0.call(this);if(this.veg)m.veg=build(this.veg);return m;};
const free0=freeMesh;freeMesh=function(m){if(m&&m.veg){for(const q of[m.veg.c,m.veg.s]){gl.deleteVertexArray(q.v);gl.deleteBuffer(q.b);}m.veg=null;}free0(m);};
function init(){prg=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 c;layout(location=2) in vec2 sz;layout(location=3) in vec2 a;layout(location=4) in float mode;
uniform mat4 VP,M;uniform vec3 sun;out vec2 uv;out vec3 w;out float hy,sh;
void main(){vec3 o=(M*vec4(p,1.)).xyz;sh=mode<0.?1.:0.;
 if(mode<0.){vec2 d=-normalize(sun.xz+vec2(.001));o.xz+=d*(c.y*sz.y*.62-.3)+vec2(-d.y,d.x)*c.x*sz.x;o.y+=.07;}
 else{o.xz+=vec2(cos(mode),sin(mode))*c.x*sz.x;o.y+=c.y*sz.y-.15;}
 uv=a;w=o;hy=c.y;gl_Position=VP*vec4(o,1.);}`,
 `in vec2 uv;in vec3 w;in float hy,sh;out vec4 o;uniform sampler2D s;uniform vec3 eye,fog,light,hlPos,hlDir;uniform float fd,hlPow,hlRange,shA;
void main(){vec4 t=texture(s,uv,-.4);float d=length(eye-w),f=1.-exp(-pow(d*fd,2.));
 if(sh>.5){if(t.a<.05)discard;o=vec4(0.,0.,0.,t.a*shA*(1.-f)*(1.-smoothstep(90.,200.,d)));return;}
 if(t.a<.38)discard;vec3 c=t.rgb*light*(.78+.28*hy);
 if(hlPow>0.){vec3 q=w-hlPos;vec2 fw=normalize(hlDir.xz);float x=dot(q.xz,fw),z=dot(q.xz,vec2(-fw.y,fw.x));
  if(x>0.&&x<hlRange)c+=t.rgb*hlPow*pow(1.-x/hlRange,1.3)*exp(-z*z/(20.+x*x*.12))*vec3(1.,.95,.84);}
 o=vec4(mix(c,fog,f),1.);}`,['VP','M','sun','s','eye','fog','light','hlPos','hlDir','fd','hlPow','hlRange','shA']);}
const I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function flush(eye){if(!queue.length||!env)return;if(!prg)init();
 const g=n=>gl.getUniform(main3.p,main3.u[n]),E=env,U=prg.u,night=E.night>0;
 const VP=g('VP'),fd=g('fogD'),hp=g('hlPow'),hPos=g('hlPos'),hDir=g('hlDir'),hR=g('hlRange');
 const light=night?[.16,.19,.27]:[0,1,2].map(i=>Math.min(1.35,E.amb[i]*.95+E.sc[i]*.62));
 gl.useProgram(prg.p);gl.uniformMatrix4fv(U.VP,false,VP);gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.fog,E.fog);gl.uniform3fv(U.sun,E.sun);gl.uniform3fv(U.light,light);gl.uniform1f(U.fd,fd);
 gl.uniform1f(U.hlPow,hp||0);gl.uniform3fv(U.hlPos,hPos);gl.uniform3fv(U.hlDir,hDir);gl.uniform1f(U.hlRange,hR||55);gl.uniform1i(U.s,7);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,atlas);
 const run=k=>{for(const[v,M]of queue){gl.uniformMatrix4fv(U.M,false,M||I);gl.bindVertexArray(v[k].v);gl.drawArrays(gl.TRIANGLES,0,v[k].n);}};
 if(save.set.shadows){gl.uniform1f(U.shA,night?.18:E.wet?.22:.5);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);run('s');gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.BLEND);gl.depthMask(true);}
 run('c');gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(main3.p);}
// ربط مع الرسم
const ss=setScene;setScene=function(u,E,q,sh){env=E;ss(u,E,q,sh);if(u===main3.u)gl.uniform1i(u.gTex,8);};
const dm=drawMesh;drawMesh=function(u,m,M){dm(u,m,M);if(m.veg&&u===main3.u&&save.set.trees)queue.push([m.veg,M]);};
const ds=drawScene;drawScene=function(u,eye,fwd,q,dist,depth,player){queue.length=0;ds(u,eye,fwd,q,dist,depth,player);if(u===main3.u)flush(eye);queue.length=0;};
return{put};})();
