'use strict';
// ===== الكاميرا الداخلية: تُحمَّل عند أول استعمال فقط =====
var INTERIORS={};
const CAB=(()=>{
const cache={},HAVE=['picanto','doblo','golfr','polo','logan','duster','p208','megane','golf7','clio','a6','rs3','hilux','master','octavia','tiguan','e50','elantra'];
let C=null,busy=false,yaw=0,pitch=0,drag=null,cyl,ball,hand,knob,frame=0,lastGear=1,shiftT=-1,sc1,sc2,prevCam=0;
const SKIN=[.72,.52,.4],SLEEVE=[.11,.13,.19],CUFF=[.07,.08,.12],JEAN=[.12,.17,.27],BLK=[.05,.05,.06],CHR=[.55,.57,.6];
const P3=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const basis=(X,Y,Z,p)=>new Float32Array([X[0],X[1],X[2],0,Y[0],Y[1],Y[2],0,Z[0],Z[1],Z[2],0,p[0],p[1],p[2],1]);
function axisRot(a,t){const[x,y,z]=a,c=Math.cos(t),s=Math.sin(t),k=1-c;
 return new Float32Array([c+x*x*k,y*x*k+z*s,z*x*k-y*s,0,x*y*k-z*s,c+y*y*k,z*y*k+x*s,0,x*z*k+y*s,y*z*k-x*s,c+z*z*k,0,0,0,0,1]);}
// أنبوب مخروطي من a إلى b
function tube(B,a,b,r1,r2,col,n){const d=vnorm(vsub(b,a)),u=vnorm(vcross(Math.abs(d[1])<.9?[0,1,0]:[1,0,0],d)),v=vcross(d,u);n=n||8;
 const ring=(p,r,k)=>{const t=k/n*6.2832;return add(add(p,u,Math.cos(t)*r),v,Math.sin(t)*r);};
 for(let k=0;k<n;k++)B.quad(ring(a,r1,k),ring(a,r1,k+1),ring(b,r2,k+1),ring(b,r2,k),col,23);}
function sphere(B,c,r,col){const p=(i,j)=>{const a=i/6*3.1416-1.5708,b=j/8*6.2832;return[c[0]+Math.cos(a)*Math.cos(b)*r,c[1]+Math.sin(a)*r,c[2]+Math.cos(a)*Math.sin(b)*r];};
 for(let i=0;i<6;i++)for(let j=0;j<8;j++)B.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),col,23);}
const mk=f=>{const B=new Builder();f(B);return B.mesh();};
// يد تلف حول أنبوب المقود: س=على طول الإطار (الإبهام +)، ع=للخارج، ص=نحو السائق
function handMesh(curl,side){return mk(B=>{const r=.031,pt=(x,f)=>[x,Math.sin(f)*r,Math.cos(f)*r],W=[0,-.018,.088];
 const F=curl?[.55,1.6,2.55,3.35]:[1.45,1.57,1.66,1.74];
 [-.033,-.012,.01,.031].forEach((x,i)=>{const w=[x*.55,W[1],W[2]],sh=i===0?.82:i===3?.95:1;let a=curl?pt(x,F[0]):[x,0,-.005];
  tube(B,w,a,.017,.0125,SKIN,7);sphere(B,a,.0122,SKIN);
  for(let k=1;k<4;k++){const b=curl?pt(x,F[0]+(F[k]-F[0])*sh):[x*(1+k*.08),-.003*k*k,-.005-.028*k*sh];tube(B,a,b,.0118-k*.0008,.0108-k*.0008,SKIN,6);sphere(B,b,.0103-k*.0007,SKIN);a=b;}});
 const t0=[.03*side,-.02,.062],t1=[.05*side,-.03,.03],t2=[.05*side,-.033,curl?.002:-.015];
 tube(B,[0,-.018,.075],t0,.022,.017,SKIN);tube(B,t0,t1,.0165,.0135,SKIN);sphere(B,t1,.0135,SKIN);tube(B,t1,t2,.0128,.0105,SKIN);sphere(B,t2,.0105,SKIN);
 sphere(B,W,.03,SKIN);});}
function initShared(){if(cyl)return;
 cyl=[[.053,.043,SLEEVE],[.042,.028,SKIN],[.078,.06,JEAN],[.04,.034,CUFF]].map(([a,b,c])=>mk(B=>tube(B,[0,0,0],[0,0,1],a,b,c,10)));
 ball=[[.053,SLEEVE],[.043,SLEEVE],[.03,SKIN],[.065,JEAN]].map(([r,c])=>mk(B=>sphere(B,[0,0,0],r,c)));
 hand={grip:handMesh(true,1),rest:handMesh(false,-1)};
 knob=mk(B=>{tube(B,[0,0,0],[0,.055,0],.022,.013,CHR);tube(B,[0,.05,-.01],[0,.095,.008],.024,.03,BLK,10);sphere(B,[0,.095,.008],.03,BLK);});}
function texQuad(tris,w,h,flipV){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<tris.length;i+=3){x0=Math.min(x0,tris[i]);x1=Math.max(x1,tris[i]);y0=Math.min(y0,tris[i+1]);y1=Math.max(y1,tris[i+1]);}
 const d=[];for(let i=0;i<tris.length;i+=3){const v=(tris[i+1]-y0)/(y1-y0);d.push(tris[i],tris[i+1],tris[i+2]-.004,(x1-tris[i])/(x1-x0),flipV?1-v:v);}
 const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null);
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
 return{vao,b,n:d.length/5,t,w,h,x:(x0+x1)/2,y:(y0+y1)/2,z:tris[2],asp:(x1-x0)/(y1-y0),hw:(x1-x0)/2,hh:(y1-y0)/2};}
let quadP=null;
function quadProg(){return quadP||(quadP=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;uniform mat4 VP,M;out vec2 uv;void main(){uv=a;gl_Position=VP*M*vec4(p,1.);}`,
 `in vec2 uv;out vec4 o;uniform sampler2D s;void main(){o=vec4(texture(s,uv).rgb,1.);}`,['VP','M','s']));}
function build(id){const d=INTERIORS[id],mesh=m=>{const p=un64(m.p,Int16Array),c=un64(m.c,Uint8Array),ix=un64(m.i,m.w?Uint32Array:Uint16Array),B=new Builder();
   for(let t=0;t<ix.length;t+=3){const v=k=>{const i=ix[t+k]*3;return[p[i]/1000,p[i+1]/1000,p[i+2]/1000];},i=ix[t]*3;B.tri(v(0),v(1),v(2),[c[i]/255,c[i+1]/255,c[i+2]/255],23);}return B.mesh();};
 initShared();
 const o={noOwn:d.noOwn,eye:d.eye,door:d.door,frame:d.frame,body:mesh(d.body),wheel:mesh(d.wheel),wc:d.wc,wa:vnorm(d.wa),wr:d.wr,gear:d.gear,
  scr:[texQuad(d.scr[0],512,192,true),texQuad(d.scr[1],512,272,true)],
  mir:d.mir.map((t,i)=>{const q=texQuad(t,i?192:256,i?128:96,false),f=gl.createFramebuffer(),r=gl.createRenderbuffer();
   gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,q.w,q.h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,q.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   q.f=f;q.r=r;q.side=[0,1,-1][i];q.fresh=false;return q;})};
 return o;}
function dispose(o){for(const m of[o.body,o.wheel,o.fm])if(m)freeMesh(m);
 for(const q of[...o.scr,...o.mir]){gl.deleteTexture(q.t);gl.deleteVertexArray(q.vao);gl.deleteBuffer(q.b);if(q.f){gl.deleteFramebuffer(q.f);gl.deleteRenderbuffer(q.r);}}}
// أول تحويل: شاشة تحميل ثم بناء الداخلية
async function enter(){
 if(busy)return;const id=save.car;
 if(!HAVE.includes(id)){toast('الداخلية متوفرة حاليا في Golf R فقط، والبقية قريبا');game.cam=prevCam;markCam();return;}
 if(cache[id]){C=cache[id];return;}
 busy=true;const box=$('#load'),wasPaused=game.paused,pr=(k,t)=>{box.innerHTML=`الداخلية<small>${t} ${Math.round(k*100)}%</small><i><b style="width:${k*100}%"></b></i>`;},wait=ms=>new Promise(r=>setTimeout(r,ms));
 game.paused=true;pr(.1,'تحميل المقصورة');box.hidden=false;
 try{await wait(60);await LD.load('m/in_'+id+'.js');pr(.55,'تركيب المقود والطبلون');await wait(120);const o=build(id);quadProg();
  // ذاكرة كرت الشاشة: نحتفظ بداخلية واحدة فقط ونحرر السابقة
  for(const k in cache){dispose(cache[k]);delete cache[k];}C=cache[id]=o;delete INTERIORS[id];delete LD.p['m/in_'+id+'.js'];pr(1,'جاهزة');await wait(350);}
 catch(e){console.error(e);toast('تعذّر تحميل الداخلية');game.cam=prevCam;markCam();}
 box.hidden=true;game.paused=wasPaused;busy=false;}
const active=()=>{$('#hud').classList.toggle('cab',game.cam===4);if(!game.on||game.cam!==4){if(game.cam!==4)prevCam=game.cam;return false;}if(!C||cache[save.car]!==C){enter();return false;}return true;};
// مصفوفة السيارة (بدون ميلان حتى تبقى المقصورة ثابتة أمام العين)
const carM=()=>chain(T(P.st.x,P.y,P.st.z),Ry(P.st.psi),Rx(-Math.atan(P.slope||0)));
function view(asp,far,sk){const M=carM(),w=C.wc,eye=[w[0]+sk*.01*(Math.random()-.5),(C.eye?C.eye[1]:1.235)+sk*.012*(Math.random()-.5),w[2]-.45];
 if(!drag){yaw*=.9;pitch*=.9;}
 const a=-.09+yaw,p=-.17+pitch-(shiftT<0?0:.17*Math.sin(Math.min(1,shiftT/.75)*3.1416)),dir=[Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p)];
 const E=P3(M,eye),At=P3(M,add(eye,dir,5)),fov=asp<1?1.35:1.08;
 const c=camera(E,At,fov,asp,far);c.VPn=camera(E,At,fov,asp,12,.04).VP;return c;}
// ---- العدادات الحقيقية وشاشة الوسط ----
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');}
function upload(q,g){gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,q.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,g.canvas);gl.activeTexture(gl.TEXTURE0);}
function dial(g,cx,cy,r,v,max,step,label,big,red){const a0=2.36,a1=7.07,an=k=>a0+(a1-a0)*Math.max(0,Math.min(1,k));
 g.lineWidth=7;g.strokeStyle='#23324a';g.beginPath();g.arc(cx,cy,r,a0,a1);g.stroke();g.strokeStyle='#2f9bff';g.beginPath();g.arc(cx,cy,r,a0,an(v/max));g.stroke();
 if(red){g.strokeStyle='#e8352a';g.beginPath();g.arc(cx,cy,r+6,an(red/max),a1);g.stroke();}
 g.textAlign='center';g.textBaseline='middle';g.font='bold 15px sans-serif';
 for(let k=0;k<=max;k+=step){const a=an(k/max),c=Math.cos(a),s=Math.sin(a);g.strokeStyle='#dde6f5';g.lineWidth=2;g.beginPath();g.moveTo(cx+c*(r-9),cy+s*(r-9));g.lineTo(cx+c*(r-2),cy+s*(r-2));g.stroke();g.fillStyle='#c6d2e6';g.fillText(k,cx+c*(r-22),cy+s*(r-22));}
 const a=an(v/max);g.strokeStyle='#ff5a3c';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(cx+Math.cos(a)*16,cy+Math.sin(a)*16);g.lineTo(cx+Math.cos(a)*(r-5),cy+Math.sin(a)*(r-5));g.stroke();g.lineCap='butt';
 g.fillStyle='#fff';g.font='bold 28px sans-serif';g.fillText(big,cx,cy+r*.55);g.fillStyle='#8ea0bc';g.font='13px sans-serif';g.fillText(label,cx,cy+r*.8);}
function cluster(){const g=sc1||(sc1=canvas(512,192)),kmh=Math.abs(P.v)*3.6;
 g.fillStyle='#05080f';g.fillRect(0,0,512,192);
 dial(g,100,100,86,P.rpm/1000,8,1,'x1000 rpm',Math.round(P.rpm/100)*100,6.5);
 dial(g,412,100,86,kmh,300,50,'km/h',Math.round(kmh));
 g.textAlign='center';g.fillStyle='#ffb13b';g.font='bold 74px sans-serif';g.fillText(P.rev||P.v<-.5?'R':P.gear,256,70);
 g.fillStyle='#8ea0bc';g.font='14px sans-serif';g.fillText(save.set.gearbox==='manual'?'M':'D',256,120);
 g.fillStyle='#1c2636';g.fillRect(206,142,100,8);g.fillStyle=P.temp>.72?'#ff4b3a':'#41d17a';g.fillRect(206,142,100*Math.min(1,P.temp),8);
 if(game.ind&&game.blink){g.fillStyle='#35e06a';g.font='bold 30px sans-serif';if(game.ind!==1)g.fillText('◀',214,172);if(game.ind!==-1)g.fillText('▶',298,172);}
 if(game.lights){g.fillStyle='#5db4ff';g.font='18px sans-serif';g.fillText('≣D',256,174);}
 upload(C.scr[0],g);}
function screen2(){const g=sc2||(sc2=canvas(512,272)),d=new Date();PHONE.wallpaper(g,512,272);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='bold 76px sans-serif';g.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),256,90);
 g.font='bold 24px sans-serif';g.fillStyle='#ffb13b';g.fillText(PHONE.S.paired?'📱 الهاتف مربوط':'تخياط تايم',256,160);
 g.fillStyle='#ffffff33';g.fillRect(96,212,320,10);g.fillStyle='#fff';g.fillRect(96,212,320*save.set.music,10);g.font='16px sans-serif';g.fillText('الصوت',256,244);
 upload(C.scr[1],g);}
// ---- المرايا الحقيقية (مرآة واحدة في كل إطار) ----
function mirrors(draw){const M=carM();let todo=C.mir.filter(m=>!m.fresh);if(!todo.length)todo=[C.mir[frame%3]];
 for(const q of todo){const s=q.side,p=[q.x,q.y,q.z-.02],dir=[s*.28,q.side?-.07:-.02,-1];
  const m=camera(P3(M,p),P3(M,add(p,dir,20)),s?.46:.3,q.asp,500);for(const i of[0,4,8,12])m.VP[i]*=-1;m.rgt=m.rgt.map(v=>-v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,q.f);gl.viewport(0,0,q.w,q.h);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw(m,!!s&&!C.noOwn);q.fresh=true;}}
// ---- الرسم ----
const put=(u,m,M)=>{gl.uniformMatrix4fv(u.M,false,M);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
function limb(u,k,a,b,M){const d=vsub(b,a),Z=vnorm(d),X=vnorm(vcross(Math.abs(Z[1])<.9?[0,1,0]:[1,0,0],Z)),Y=vcross(Z,X);put(u,cyl[k],mul(M,basis(X,Y,[d[0],d[1],d[2]],a)));}
function joint(u,k,p,M){put(u,ball[k],mul(M,T(...p)));}
// ذراع من عظمتين: المرفق يُحسب من موضع الكتف واليد
function arm(u,sh,wr,pole,M){const d=vsub(wr,sh),L=Math.max(.05,Math.hypot(...d)),n=vnorm(d),a=.31,b=.29,l=Math.min(L,a+b-.005),x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x));
 let q=add(pole,n,-vdot(pole,n));q=vnorm(q);const el=add(add(sh,n,x),q,h);
 joint(u,0,sh,M);limb(u,0,sh,el,M);joint(u,1,el,M);limb(u,1,el,wr,M);limb(u,3,add(el,vsub(wr,el),-.02),add(el,vsub(wr,el),.16),M);}
const lerp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
function draw(cam,night,dt){
 const u=main3.u,M=carM(),w=C.wc,ax=C.wa,turn=-P.st.steer*2.1;
 if(frame++%3===0){cluster();if(frame%30===1||frame<6)screen2();}
 if(P.gear!==lastGear){if(save.set.gearbox==='manual'&&!game.paused)shiftT=0;lastGear=P.gear;}
 if(shiftT>=0&&!game.paused){shiftT+=dt;if(shiftT>.75)shiftT=-1;}
 gl.useProgram(main3.p);gl.uniformMatrix4fv(u.VP,false,cam.VPn);gl.uniform3fv(u.eye,cam.eye);gl.uniform1f(u.backK,0);
 put(u,C.body,M);
 put(u,C.wheel,chain(M,T(...w),axisRot(ax,turn),T(-w[0],-w[1],-w[2])));
 // اليد اليمنى على المقود (أو على ذراع السرعة عند التبديل)
 const e1=vnorm(add([-1,0,0],ax,ax[0])),e2=vnorm(vcross(ax,e1)),up=e2[1]<0?[-e2[0],-e2[1],-e2[2]]:e2;
 const th=.75-Math.max(-.55,Math.min(.6,-turn*.6)),cs=Math.cos(th),sn=Math.sin(th);
 const rd=[e1[0]*cs+up[0]*sn,e1[1]*cs+up[1]*sn,e1[2]*cs+up[2]*sn],tg=[up[0]*cs-e1[0]*sn,up[1]*cs-e1[1]*sn,up[2]*cs-e1[2]*sn];
 let pos=add(w,rd,C.wr-.014),X=tg,Y=rd,Z=ax;
 const g=C.gear,push=shiftT<0?0:ease((shiftT-.2)/.14)-ease((shiftT-.36)/.12),kp=[g[0],g[1],g[2]];
 if(shiftT>=0){const k=ease(shiftT/.2)-ease((shiftT-.48)/.26),dir=P.gear>=0?1:1,onKnob=[g[0],g[1]+.118,g[2]-.012+push*.035*dir];
  pos=lerp(pos,onKnob,k);pos[1]+=Math.sin(k*3.1416)*.05;X=vnorm(lerp(X,[1,0,0],k));Y=vnorm(lerp(Y,[0,0,1],k));Z=vnorm(lerp(Z,[0,1,0],k));}
 const Zo=vnorm(add(Z,X,-vdot(Z,X))),Yo=vnorm(add(add(Y,X,-vdot(Y,X)),Zo,-vdot(Y,Zo))),Xo=vcross(Yo,Zo),Hm=basis(Xo,Yo,Zo,pos);
 put(u,hand.grip,mul(M,Hm));
 arm(u,[w[0]-.21,w[1]+.06,w[2]-.5],P3(Hm,[0,-.018,.09]),[-.35,-1,-.1],M);
 put(u,knob,chain(M,T(...kp),Rx(push*.35)));
 // اليد اليسرى مرتاحة على حافة الباب
 const L=basis([0,0,-1],[-.25,.97,0],[-.97,-.25,0],[0,0,0]),lf=basis([1,0,0],[0,1,0],[0,0,1],[C.door||w[0]+.34,w[1]+.08,w[2]+.03]),
  Hl=mul(lf,basis([.97,0,.25],[0,1,0],[-.25,-.05,-.96],[0,0,0]));
 put(u,hand.rest,mul(M,Hl));arm(u,[w[0]+.21,w[1]+.06,w[2]-.5],P3(Hl,[0,-.018,.09]),[.6,-1,-.1],M);
 // الفخذان
 for(const s of[-1,1]){const hip=[w[0]+s*.11,w[1]-.32,w[2]-.55],kn=[w[0]+s*.16,w[1]-.28,w[2]-.1];limb(u,2,hip,kn,M);joint(u,3,kn,M);}
 if(night||game.lights){gl.uniform1f(u.emis,1);put(u,leds6(),C.frame?chain(M,T(0,w[1]-.92,w[2]-.305)):M);}
 if(C.frame){put(u,frames(),M);}
 const q=quadProg();gl.useProgram(q.p);gl.uniformMatrix4fv(q.u.VP,false,cam.VPn);gl.uniformMatrix4fv(q.u.M,false,M);gl.uniform1i(q.u.s,6);gl.activeTexture(gl.TEXTURE6);
 for(const o of[...C.scr,...C.mir]){gl.bindTexture(gl.TEXTURE_2D,o.t);gl.bindVertexArray(o.vao);gl.drawArrays(gl.TRIANGLES,0,o.n);}
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(main3.p);}
// إطارات الشاشات والمرايا للسيارات التي أضيفت لها
function frames(){return C.fm||(C.fm=mk(B=>{for(const q of[...C.scr,...C.mir]){const w=q.hw+.008,h=q.hh+.008,z=q.z+.001,c=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>[q.x+a,q.y+b,z]);
   for(let i=0;i<4;i++)tube(B,c[i],c[(i+1)%4],.009,.009,[.05,.05,.06],6);}}));}
let _l6=null;function leds6(){return _l6||(_l6=mk(B=>{const c=[.25,.72,1],s=(a,b)=>{const n=B.f.length;tube(B,a,b,.0035,.0035,c,4);for(let i=n+6;i<B.f.length;i+=7)B.f[i]=6;};
 s([-.72,.885,.47],[-.2,.9,.47]);for(const x of[-1,1]){s([x*.74,.86,.42],[x*.76,.82,-.05]);s([x*.76,.82,-.05],[x*.745,.8,-.5]);}}));}
// سحب الإصبع على الشاشة = الالتفات بالرأس
addEventListener('pointerdown',e=>{if(game.cam===4&&game.on&&(e.target===cv||e.target===h2d||e.target.id==='hud'))drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,p:pitch};});
addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){yaw=Math.max(-1.2,Math.min(1.2,drag.a+(e.clientX-drag.x)*.006));pitch=Math.max(-.45,Math.min(.35,drag.p+(e.clientY-drag.y)*.004));}});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(drag&&e.pointerId===drag.id)drag=null;});
// مواضع على الشاشة (بكسل CSS) لشاشة السيارة ولحامل الهاتف
let lastVP=null;
function proj(p){if(!lastVP||!C)return null;const q=P3(carM(),p),m=lastVP,w=m[3]*q[0]+m[7]*q[1]+m[11]*q[2]+m[15];if(w<=0)return null;
 return{x:(P3(m,q)[0]/w+1)/2*innerWidth,y:(1-P3(m,q)[1]/w)/2*innerHeight};}
function tablet(){if(!C||game.cam!==4)return null;const o=C.scr[1],hw=o.hw,hh=o.hh,z=o.z-.004,ps=[[hw,hh],[-hw,hh],[hw,-hh],[-hw,-hh]].map(([a,b])=>proj([o.x+a,o.y+b,z]));
 if(ps.some(p=>!p))return null;const xs=ps.map(p=>p.x),ys=ps.map(p=>p.y),x=Math.min(...xs),y=Math.min(...ys);return{x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y};}
const vent=()=>C&&proj([C.wc[0]-.3,C.wc[1]+.1,C.wc[2]+.14]);
const draw2=(cam,night,dt)=>{lastVP=cam.VPn;draw(cam,night,dt);};
return{active,view,draw:draw2,mirrors,tablet,vent};
})();
