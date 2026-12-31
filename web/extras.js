'use strict';
// ===== الطيارة، اللوحات الإشهارية، لافتات الطريق =====
const XTRA=(()=>{
let M_=null,quadP,atlasT,adT=[],post,plane=null,nextPlane=12;
const mesh=(m,mat)=>{const p=un64(m.p,Int16Array),c=un64(m.c,Uint8Array),I=un64(m.i,m.w?Uint32Array:Uint16Array),B=new Builder();
 for(let t=0;t<I.length;t+=3){const v=k=>{const i=I[t+k]*3;return[p[i]/1000,p[i+1]/1000,p[i+2]/1000];},i=I[t]*3;B.tri(v(0),v(1),v(2),[c[i]/255,c[i+1]/255,c[i+2]/255],mat);}return B.mesh();};
function texture(src){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);return t;}
// ---- الإشهارات: صور المستخدم في مجلد ads (ad1.jpg إلى ad8.jpg) ----
function defaultAd(n){const c=document.createElement('canvas');c.width=512;c.height=208;const g=c.getContext('2d'),[a,b,t,s]=[['#0b3d91','#1767d1','تخياط تايم','T5YAT TIME'],['#b4121b','#e8572a','إعلانك هنا','ضع صورتك في مجلد ads'],['#0c5c3c','#16a06a','سُق بحذر','عائلتك تنتظرك'],['#111111','#444444','حزام الأمان','يحمي حياتك']][n%4];
 const gr=g.createLinearGradient(0,0,512,208);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,512,208);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 70px sans-serif';g.fillText(t,256,86);g.font='bold 30px sans-serif';g.fillStyle='#ffd257';g.fillText(s,256,162);return c;}
function loadAds(){const user=[];const put=(img)=>{const c=document.createElement('canvas');c.width=512;c.height=208;c.getContext('2d').drawImage(img,0,0,512,208);
  try{const t=texture(c);if(!user.length)adT=[];user.push(t);adT.push(t);}catch(e){}};
 const data=typeof ADS_DATA!=='undefined'?ADS_DATA:null;
 for(let i=1;i<=8;i++){const src=data?data[i-1]:'ads/ad'+i+'.jpg';if(!src)continue;const im=new Image();im.onload=()=>put(im);im.src=src;}}
function init(){M_={plane:mesh(XD.plane,10),board:mesh(XD.board,0)};
 quadP=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;uniform mat4 VP,M;uniform vec4 r;out vec2 uv;out vec3 w;void main(){uv=r.xy+a*r.zw;vec4 q=M*vec4(p,1.);w=q.xyz;gl_Position=VP*q;}`,
 `in vec2 uv;in vec3 w;out vec4 o;uniform sampler2D s;uniform vec3 eye,fog,li;uniform float fd;void main(){vec4 c=texture(s,uv);if(c.a<.5)discard;float f=1.-exp(-pow(length(eye-w)*fd,2.));o=vec4(mix(c.rgb*li,fog,f),1.);}`,['VP','M','r','s','eye','fog','li','fd']);
 const d=new Float32Array([-.5,-.5,0,0,1, .5,-.5,0,1,1, .5,.5,0,1,0, -.5,-.5,0,0,1, .5,.5,0,1,0, -.5,.5,0,0,0]),vao=gl.createVertexArray(),b=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null);M_.quad=vao;
 const B=new Builder();B.box(0,0,0,.06,2.2,.06,[.45,.47,.5],0);post=B.mesh();
 for(let i=0;i<4;i++)adT.push(texture(defaultAd(i)));loadAds();
 const im=new Image();im.onload=()=>atlasT=texture(im);im.src=XD.atlas;}
function spawn(){const s=P.st,f=[Math.sin(s.psi),Math.cos(s.psi)],r=[-f[1],f[0]];
 const a=[s.x+f[0]*330+r[0]*260,115,s.z+f[1]*330+r[1]*260],b=[s.x+f[0]*230-r[0]*330,45,s.z+f[1]*230-r[1]*330];
 plane={a,b,t:0,yaw:Math.atan2(b[0]-a[0],b[2]-a[2])};}
let lastT=0;
const planeM=()=>{const p=plane,k=p.t/24;return chain(T(p.a[0]+(p.b[0]-p.a[0])*k,p.a[1]+(p.b[1]-p.a[1])*k,p.a[2]+(p.b[2]-p.a[2])*k),Ry(p.yaw),Rx(.09));};
// ---- الرسم ----
function draw(E,eye,q){if(!M_)init();
 const dt=Math.min(.05,Math.max(0,time-lastT));lastT=time;
 if(!game.paused){if(plane){plane.t+=dt;if(plane.t>24){plane=null;nextPlane=70+Math.random()*90;}}else if((nextPlane-=dt)<0)spawn();}
 const u=main3.u,fd=gl.getUniform(main3.p,u.fogD),dist=Math.max(q.dist,200);
 if(plane){gl.uniform1f(u.fogD,fd*.3);gl.uniform1f(u.backK,0);drawMesh(u,M_.plane,mul(planeM(),Sc(50,50,50)));gl.uniform1f(u.fogD,fd);gl.uniform1f(u.backK,1);}
 const hi=W.signHi||W.hi||8.8,signs=[],ads=[],no=s=>(W.noAds&&W.noAds(s))||(window.SIDE&&SIDE.gap(W.rev?W.len-s:s));
 const each=(off,step,far,f)=>{for(let k=Math.max(0,Math.ceil((P.s-40-off)/step));;k++){const s=off+k*step;if(s>P.s+Math.min(far,dist)||s>W.len-10)break;f(s,k);}};
 each(130,230,240,(s,k)=>{if(no(s))return;const r=roadAt(s,hi+2.4);drawMesh(u,post,chain(T(r.x,r.y,r.z),Ry(r.yaw)));signs.push([chain(T(r.x,r.y+2.9,r.z),Ry(r.yaw+Math.PI),T(0,0,.08),Sc(1.6,1.6,1)),(k*7+3)%16]);});
 each(330,540,430,(s,k)=>{if(no(s))return;const r=roadAt(s,hi+10),m=chain(T(r.x,r.y-1,r.z),Ry(r.yaw+Math.PI/2));drawMesh(u,M_.board,m);ads.push([chain(m,T(1.72,9,0),Ry(Math.PI/2),Sc(9.7,3.9,1)),k%Math.max(1,adT.length)]);});
 gl.useProgram(quadP.p);const Q_=quadP.u;gl.uniformMatrix4fv(Q_.VP,false,gl.getUniform(main3.p,u.VP));gl.uniform3fv(Q_.eye,eye);gl.uniform3fv(Q_.fog,E.fog);gl.uniform1f(Q_.fd,fd);gl.uniform1i(Q_.s,6);
 gl.activeTexture(gl.TEXTURE6);gl.bindVertexArray(M_.quad);
 const li=E.night?.55:1;gl.uniform3f(Q_.li,li,li,li);
 if(atlasT){gl.bindTexture(gl.TEXTURE_2D,atlasT);for(const[m,i]of signs){gl.uniformMatrix4fv(Q_.M,false,m);gl.uniform4f(Q_.r,(i%4)*.25,(i>>2)*.25,.25,.25);gl.drawArrays(gl.TRIANGLES,0,6);}}
 gl.uniform3f(Q_.li,1,1,1);gl.uniform4f(Q_.r,0,0,1,1);for(const[m,i]of ads){gl.bindTexture(gl.TEXTURE_2D,adT[i]);gl.uniformMatrix4fv(Q_.M,false,m);gl.drawArrays(gl.TRIANGLES,0,6);}
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(main3.p);}
// ومضات الطيارة: أحمر (منبه) وأبيض (ومضتان)
function lights(add){if(!plane)return;const m=planeM(),t=time%1.2,put=(p,c,sz)=>sprite(add,[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],c,1,sz);
 if(t<.14){put([0,2,2],[1,.08,.05],4);put([0,11,2],[1,.08,.05],4);}
 if((t>.5&&t<.57)||(t>.68&&t<.75)){put([29,6,-6],[1,1,1],4.5);put([-29,6,-6],[1,1,1],4.5);put([0,8,-29],[1,1,1],3.5);}}
return{draw,lights,spawnNow:()=>{nextPlane=0;}};
})();
