'use strict';
// ===== تجهيز موديلات السيارات: فصل العجلات والطلاء والزجاج =====
const carCache={};
// السيارات التي أضواؤها LED (مع إشارة ديناميكية متحركة)، والباقي هالوجين
const LEDS={ibiza:1,leon:1,coolray:1,g63:1,passatb8:1,lc500:1,aventador:1,a6:1,golfr:1,rs3:1,elantra:1,tiguan:1};
// مصباح الهالوجين يشتعل وينطفئ بالتدريج
const lampLv=new WeakMap();
function warmUp(o,k,on){const now=performance.now()/1000;let m=lampLv.get(o);if(!m)lampLv.set(o,m={});let s=m[k];if(!s)s=m[k]={v:on?1:0,t:now};
 const dt=Math.min(.1,now-s.t);s.t=now;s.v+=((on?1:0)-s.v)*(1-Math.exp(-dt/(on?.05:.085)));return s.v;}
// حالة الإشارة: LED = عدد الشرائح المضاءة، هالوجين = شدة التوهج
const ledSegs=()=>game.blink?Math.min(4,1+(game.bp/.065|0)):0;
const halLevel=()=>game.bp<.38?Math.min(1,game.bp/.11):Math.max(0,1-(game.bp-.38)/.15);
function prepCar(id,lo){
 const key=id+(lo?'_lo':'');if(carCache[key])return carCache[key];
 const m=(lo?MODELS_LO:MODELS)[id],P=un64(m.p,Int16Array),C=un64(m.c,Uint8Array),Ix=un64(m.i,m.w?Uint32Array:Uint16Array),nv=P.length/3;
 let hw=0,z0=1e9,z1=-1e9,ymax=0;const used=new Uint8Array(nv);for(const i of Ix)used[i]=1;
 const zs=[[],[]];
 for(let i=0;i<nv;i++)if(used[i]){const x=P[i*3]/1000,y=P[i*3+1]/1000,z=P[i*3+2]/1000;hw=Math.max(hw,Math.abs(x));z0=Math.min(z0,z);z1=Math.max(z1,z);ymax=Math.max(ymax,y);if(y<.05&&Math.abs(x)>.4)zs[z>0?1:0].push(z);}
 const avg=(a,d)=>a.length?a.reduce((s,v)=>s+v,0)/a.length:d;
 const wz=[avg(zs[0],-1.25),avg(zs[1],1.3)],R=(CARS.find(c=>c.id===id)||{}).R||(id==='duster'?.36:.32);
 // لون الطلاء = اللون الأكثر انتشارا في جسم السيارة
 const paint=pickPaint(P,C,Ix);
 const body=new Builder(),wheels=[0,1,2,3].map(()=>({tire:new Builder(),rim:new Builder()})),tris=[];
 for(let t=0;t<Ix.length;t+=3){const v=[0,1,2].map(k=>{const i=Ix[t+k];return[P[i*3]/1000,P[i*3+1]/1000,P[i*3+2]/1000];}),i=Ix[t];
  const col=[C[i*3]/255,C[i*3+1]/255,C[i*3+2]/255];
  const cx=(v[0][0]+v[1][0]+v[2][0])/3,cz=(v[0][2]+v[1][2]+v[2][2])/3,f=cz>0?1:0;
  if(Math.abs(cx)>.55&&v.every(p=>Math.hypot(p[1]-R,p[2]-wz[f])<R+.035)){
   const w=wheels[f*2+(cx>0?1:0)],rr=Math.max(...v.map(p=>Math.hypot(p[1]-R,p[2]-wz[f]))),hub=[cx>0?hw-.2:-(hw-.2),R,wz[f]];
   (rr<R*.74?w.rim:w.tire).tri(...v.map(p=>vsub(p,hub)),rr<R*.74?col:col.map(c=>c*.55),rr<R*.74?10:0);continue;}
  const glass=Math.abs(C[i*3]-25)<12&&Math.abs(C[i*3+1]-33)<12&&Math.abs(C[i*3+2]-49)<14&&v[0][1]>.75;
  const isP=paintTri(P,C,i,v[0][1],paint);
  body.tri(...v,col,glass?5:isP?4:0);tris.push(v);}
 // الأضواء واللوحات: قصّ أسطح الهيكل نفسه حتى تلتصق بشكل السيارة
 const patch=(x,y,w,h,front,col,mat,off,pow,quad)=>{const sg=front?1:-1,poly=quad?quad.slice():[];
  for(let k=0;k<(quad?0:20);k++){const a=k/20*6.2832,c=Math.cos(a),s=Math.sin(a),e=2/(pow||2.6);poly.push([x+Math.sign(c)*Math.pow(Math.abs(c),e)*w/2,y+Math.sign(s)*Math.pow(Math.abs(s),e)*h/2]);}
  const cand=[];for(const v of tris){const xs=v.map(p=>p[0]),ys=v.map(p=>p[1]),zz=(v[0][2]+v[1][2]+v[2][2])/3*sg;
   if(zz<.9||Math.max(...xs)<x-w/2||Math.min(...xs)>x+w/2||Math.max(...ys)<y-h/2||Math.min(...ys)>y+h/2)continue;
   const n=vnorm(vcross(vsub(v[1],v[0]),vsub(v[2],v[0])));if(Math.abs(n[2])<.18)continue;
   cand.push({v,z:zz,x:(xs[0]+xs[1]+xs[2])/3,y:(ys[0]+ys[1]+ys[2])/3});}
  const b=new Builder();let zm=0,nz=0;
  for(const t of cand){let top=t.z;for(const o of cand)if(Math.abs(o.x-t.x)<.05&&Math.abs(o.y-t.y)<.04&&o.z>top)top=o.z;if(top-t.z>.07)continue;
   let q=t.v;for(let e=0;e<poly.length&&q.length;e++){const A=poly[e],B=poly[(e+1)%poly.length],d=p=>(B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]),out=[];
    for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length],dp=d(p),dr=d(r);if(dp>=0)out.push(p);
     if((dp>=0)!==(dr>=0)){const k=dp/(dp-dr);out.push([p[0]+(r[0]-p[0])*k,p[1]+(r[1]-p[1])*k,p[2]+(r[2]-p[2])*k]);}}q=out;}
   for(let i=1;i+1<q.length;i++){const o=p=>[p[0],p[1],p[2]+sg*off];b.tri(o(q[0]),o(q[i]),o(q[i+1]),col,mat);}
   if(q.length>2){zm+=t.z;nz++;}}
  return{mesh:b.n?b.mesh():null,z:sg*(nz?zm/nz:(front?z1-.2:-z0-.2))};};
 const g=LAMPS[id],H=g.h,Tl=g.t,L={head:[],hi:[],tail:[],stop:[],indL:[],indR:[],fogL:[],fogR:[],rev:[],lens:[]},pos={head:[],tail:[],indL:[],indR:[],fogL:[],fogR:[],rev:[]},led=!!LEDS[id];
 const add=(n,x,y,front,w,h,col,off,seg)=>{const r=patch(x,y,w,h,front,col,6,off||.012,seg===undefined?0:6);if(r.mesh){r.mesh.seg=seg;r.mesh.front=front;L[n].push(r.mesh);}if(pos[n])pos[n].push([x,y,r.z+(front?.06:-.06),seg]);};
 // LED: الإشارة أربع شرائح تشتعل من الداخل نحو الخارج
 const ind=(n,s,x,y,front,w,h,off)=>{if(!led)return add(n,x,y,front,w,h,[1,.55,.02],off);for(let k=0;k<4;k++)add(n,x+s*w*1.2*((k+.5)/4-.5),y,front,w*1.2/4*.92,h,[1,.62,.02],off,k);};
 const lens=(x,y,front,w,h,col,mat,off)=>{const r=patch(x,y,w,h,front,col,mat,off||.006);if(r.mesh)L.lens.push(r.mesh);};
 for(const s of[-1,1]){const side=s<0?'indR':'indL'; // +x هو يسار السيارة
  const [hx,hy,hw2,hh]=H,[tx,ty,tw,th]=Tl;
  const g2=SIG[id];
  // قطعة محدبة تُقص من سطح الهيكل: n قائمة الإضاءة، أو 0 للزجاج الثابت
  const cut=(n,pts,front,col,off)=>{const q=pts.map(p=>[s*p[0],p[1]]);let A=0;q.forEach((p,i)=>{const r=q[(i+1)%q.length];A+=p[0]*r[1]-r[0]*p[1];});if(A<0)q.reverse();
    const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const r=patch((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,front,col,n?6:10,off,0,q);if(r.mesh){r.mesh.front=front;(n?L[n]:L.lens).push(r.mesh);}};
  const line=(n,lines,front,col,th,off)=>{for(const ln of lines)for(let i=0;i+1<ln.length;i++){const a=ln[i],b=ln[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ex=dx/l*th*.4,ey=dy/l*th*.4,nx=-dy/l*th/2,ny=dx/l*th/2;
    cut(n,[[a[0]-ex-nx,a[1]-ey-ny],[b[0]+ex-nx,b[1]+ey-ny],[b[0]+ex+nx,b[1]+ey+ny],[a[0]-ex+nx,a[1]-ey+ny]],front,col,off);}};
  const dot=(n,x,y,r,col,off)=>cut(n,Array.from({length:16},(_,k)=>[x+Math.cos(k*Math.PI/8)*r,y+Math.sin(k*Math.PI/8)*r]),true,col,off);
  // الأمامي: الغلاف ثم حلقة وعدسة لكل دائرة (منفصلة عن الأخرى)
  if(g2.h)cut(0,g2.h,true,[.3,.35,.42],.006);
  for(const[x,y,r]of g2.p){dot(0,x,y,r,[.72,.76,.82],.009);dot(0,x,y,r*.72,[.16,.19,.24],.011);dot(0,x,y,r*.5,[.75,.81,.9],.013);
    dot(g2.halo?'head':'hi',x,y,r*(g2.halo?.72:.6),g2.halo?[1,.86,.58]:[.92,.96,1],.017);}
  line(0,g2.d,true,[.8,.85,.92],.022,.011);line('head',g2.d,true,[.9,.95,1],.02,.016);
  // الخلفي: الغلاف أحمر داكن بشكل الضوء، والخطوط تشتعل، والفرامل تضيء الغلاف
  for(const q of(Array.isArray(g2.t[0][0])?g2.t:[g2.t]))cut(0,q,false,[.3,.02,.025],.008);line(0,g2.l,false,[.6,.04,.04],.024,.012);line('tail',g2.l,false,[1,.07,.04],.022,.018);
  for(const q of(Array.isArray(g2.t[0][0])?g2.t:[g2.t]))cut('stop',q,false,[.85,.03,.02],.014);
  pos.head.push([s*g2.p[0][0],g2.p[0][1],z1+.04]);
  // أضواء الضباب (أونتيبريار) حسب شكل كل سيارة
  {const[fx,fy,fw,fh,kind]=g2.f,fn=s<0?'fogR':'fogL',cells=kind==='q'?[[-.28,.26],[.28,.26],[-.28,-.26],[.02,-.26]].map(([u,v])=>[u*fw,v*fh,fw*.38,fh*.38]):kind==='v'?[[0,.3],[0,-.3]].map(([u,v])=>[u*fw,v*fh,fw,fh*.34]):[[0,0,fw,fh]];
   for(const[du,dv,cw,ch]of cells){const x=s*(fx+du),p=kind==='r'?2:6;const r=patch(x,fy+dv,cw*1.2,ch*1.2,true,[.45,.48,.52],10,.008,p);if(r.mesh)L.lens.push(r.mesh);
    const o=patch(x,fy+dv,cw,ch,true,[1,.93,.74],6,.018,p);if(o.mesh){o.mesh.front=true;L[fn].push(o.mesh);pos[fn].push([x,fy+dv,o.z+.06]);}}}
  ind(side,s,s*(hx+hw2*.32),hy-hh*.06,true,hw2*.26,hh*.62,.016);ind(side,s,s*(tx+tw*.08),ty-th*.3,false,tw*.62,th*.26,.016);
  add('rev',s*(tx-tw*.3),ty-th*.04,false,tw*.24,th*.3,led?[.92,.96,1]:[1,.9,.68],.018);}
 // لوحة جزائرية: رقم تسلسلي (5) ثم الصنف وسنة السيارة (3) ثم الولاية (2). الأمامية بيضاء والخلفية صفراء
 const num=plateText(id);
 for(const[y,front,col]of[[g.pf,true,[.93,.93,.9]],[g.pr,false,[.96,.76,.06]]]){const sg=front?1:-1;let z=-1e9;
  for(const v of tris){const zz=Math.max(v[0][2]*sg,v[1][2]*sg,v[2][2]*sg);if(zz>.9&&zz>z&&v.some(p=>Math.abs(p[0])<.26&&Math.abs(p[1]-y)<.06))z=zz;}
  if(z<0)z=front?z1-.05:-z0-.05;
  L.lens.push(plateMesh(num,y,sg*(z+.012),sg,col));}
 const bm=body.mesh();smoothNormals(bm,body,id==='p208'||id==='doblo'?3:1);
 let far=null;if(lo){const a=new Builder();a.f=body.f.slice();a.n=body.n;wheels.forEach((w,k)=>{const h=[k%2?hw-.2:-(hw-.2),R,wz[k>>1]];for(const p of[w.tire,w.rim]){const f=p.f;for(let i=0;i<f.length;i+=7)a.f.push(f[i]+h[0],f[i+1]+h[1],f[i+2]+h[2],f[i+3],f[i+4],f[i+5],f[i+6]);a.n+=p.n;}});far=a.mesh();smoothNormals(far,a);}
 return carCache[key]={far,body:bm,wheels:wheels.map((w,k)=>({tire:w.tire.n?w.tire.mesh():null,rim:w.rim.n?w.rim.mesh():null,
   hub:[k%2?hw-.2:-(hw-.2),R,wz[k>>1]],front:k>>1})),lights:L,pos,R,hw,z0,z1,ymax};
}
// سنة كل سيارة (تظهر في لوحة الترقيم)
const YEARS={ibiza:19,leon:17,coolray:24,accent:4,passatb5:99,patrol:97,passatb8:19,zr1:10,lc500:21,g63:24,aventador:13,polo:12,picanto:16,logan:15,duster:18,doblo:24,p208:19,megane:12,golf6:13,golf7:17,clio:15,a6:16,golfr:25,rs3:22,hilux:14,master:13,octavia:18,tiguan:24,e50:96,elantra:24};
function plateText(id){let h=7;for(const c of id)h=(h*131+c.charCodeAt(0))%99991;
 return String(h).padStart(5,'0')+' 1'+String(YEARS[id]||15).padStart(2,'0')+' '+[16,31,9,39,25][h%5].toString().padStart(2,'0');}
// أرقام 5×7 كمربعات صغيرة
const DIGITS=['01110100011001110101110011000101110','00100011000010000100001000010001110','01110100010000100010001000100011111','11111000100010000010000011000101110','00010001100101010010111110001000010',
 '11111100001111000001000011000101110','00110010001000011110100011000101110','11111000010001000100010000100001000','01110100011000101110100011000101110','01110100011000101111000010001001100'];
function plateMesh(text,y,z,sg,col){const b=new Builder(),W2=.26,H2=.058,k=[.04,.04,.04];
 // sg: من يقابل اللوحة يشوف +x على يمينه في الأمام، و -x في الخلف
 const q=(u0,v0,u1,v1,zz,c)=>b.quad([sg*u0,y+v0,zz],[sg*u1,y+v0,zz],[sg*u1,y+v1,zz],[sg*u0,y+v1,zz],c,10);
 q(-W2-.008,-H2-.008,W2+.008,H2+.008,z-sg*.002,k);q(-W2,-H2,W2,H2,z,col);
 const px=.0064,py=.0112,adv=c=>c===' '?.026:.039;let u=-[...text].reduce((s,c)=>s+adv(c),0)/2+.0035;
 for(const c of text){if(c!==' '){const d=DIGITS[+c];for(let r=0;r<7;r++)for(let i=0;i<5;i++){if(d[r*5+i]!=='1')continue;let n=1;while(i+n<5&&d[r*5+i+n]==='1')n++;
    q(u+i*px,(2.5-r)*py,u+(i+n)*px,(3.5-r)*py,z+sg*.0015,k);i+=n-1;}}u+=adv(c);}
 return b.mesh();}
// نورمال ناعمة مع الحفاظ على الحواف الحادة
function smoothNormals(mesh,b,passes){const f=b.f,n=b.n,fn=[],map=new Map(),key=i=>Math.round(f[i*7]*500)+','+Math.round(f[i*7+1]*500)+','+Math.round(f[i*7+2]*500),keys=[];
 for(let t=0;t<n;t+=3){const p=k=>[f[(t+k)*7],f[(t+k)*7+1],f[(t+k)*7+2]],c=vcross(vsub(p(1),p(0)),vsub(p(2),p(0)));fn.push(c);
  for(let k=0;k<3;k++){const s=key(t+k);keys.push(s);let a=map.get(s);if(!a)map.set(s,a=[]);a.push(t/3);}}
 const unit=fn.map(vnorm),out=new Int8Array(n*4);
 // تمريرات إضافية توسّع التنعيم وتخفي انعواجات الموديلات الخشنة
 let cur=fn,vn=[];for(let pass=0;pass<(passes||1);pass++){for(let i=0;i<n;i++){const me=unit[i/3|0];let x=0,y=0,z=0;for(const j of map.get(keys[i])){const d=vdot(me,unit[j]);if(Math.abs(d)<.62)continue;const s=d<0?-1:1;x+=cur[j][0]*s;y+=cur[j][1]*s;z+=cur[j][2]*s;}vn[i]=[x,y,z];}
  if(pass+1<(passes||1))cur=fn.map((c,t)=>{const u=unit[t],s=[0,0,0];for(let k=0;k<3;k++){const v=vnorm(vn[t*3+k]),g=vdot(v,u)<0?-1:1;for(let q=0;q<3;q++)s[q]+=v[q]*g;}const l=Math.hypot(...c);return vnorm(s).map(v=>v*l);});}
 for(let i=0;i<n;i++){const[x,y,z]=vn[i],l=Math.hypot(x,y,z)||1;out[i*4]=x/l*127;out[i*4+1]=y/l*127;out[i*4+2]=z/l*127;}
 gl.bindVertexArray(mesh.vao);mesh.nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh.nb);gl.bufferData(gl.ARRAY_BUFFER,out,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,3,gl.BYTE,true,4,0);gl.bindVertexArray(null);}
// look: {paint,rim,rimSize,spoiler}
// يعيد false (موديل كامل) فقط إذا كانت السيارة قريبة وملفها جاهز؛ ويحمّله مسبقا من بعيد
const fullBusy={};
function farCar(c,depth){const d=Math.abs(c.s-P.s);if(d>60||depth)return true;
 if(!MODELS[c.id]||!carCache[c.id]){if(!fullBusy[c.id]){fullBusy[c.id]=1;LD.car(c.id).then(()=>prepCar(c.id)).catch(()=>{}).finally(()=>fullBusy[c.id]=0);}return true;}
 return d>(c.full?24:20)?!(c.full=false):!(c.full=true);}
// الضباب: مفتاحه من المرأب، ومع خيار التناوب يضرب عكس الكلينيوتو في نفس الجهة
const fogOn=(st,act)=>st.alt&&act?!game.blink:!!st.fog;
function drawCar(P,id,pos,yaw,st,look,lo,depth){
 const u=P.u,base=chain(T(pos[0],pos[1],pos[2]),Ry(yaw),Rx(st.slope||0));
 if(lo===true){const m=lightMesh(id);if(!depth){gl.uniform3fv(u.paint,look.paint||[-1,0,0]);gl.uniform1f(u.tint,.45);}gl.uniformMatrix4fv(u.M,false,base);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);return;}
 const mid=lo==='mid';if(!mid&&!MODELS[id]){LD.car(id).catch(()=>{});return;}
 const c=prepCar(id,mid);
 const bodyM=chain(base,T(0,.55,0),Rz(st.roll||0),Rx(st.pitch||0),T(0,-.55,0));
 const draw=(m,M)=>{if(!m)return;gl.uniformMatrix4fv(u.M,false,M);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
 if(!depth){gl.uniform3fv(u.paint,look.paint||[-1,0,0]);gl.uniform1f(u.tint,look.tint===undefined?.45:look.tint);}
 if(c.far&&(depth||st.far)){draw(c.far,base);return;}
 draw(c.body,bodyM);
 for(const w of c.wheels){const M=chain(base,T(...w.hub),Ry(w.front?-(st.steer||0)*.45:0),Rx(st.spin||0));draw(w.tire,M);
  if(!depth)gl.uniform3fv(u.paint,[-1,0,0]);const k=look.rimSize||1;draw(w.rim,chain(M,Sc(1,k,k)));
  if(look.rim&&w.rim&&!depth){gl.uniform1f(u.emis,1);const s=w.hub[0]>0?1:-1;draw(rimMesh(c.R*k),chain(M,T(s*.13,0,0),Sc(s,1,1)));}}
 if(look.spoiler){if(!depth)gl.uniform3fv(u.paint,look.paint||[-1,0,0]);draw(spoilerMesh(),chain(bodyM,T(0,c.ymax*.72,c.z0+.28),Sc(c.hw/1.05,1,1)));}
 if(depth)return;
 c.lights.lens.forEach(m=>draw(m,bodyM));
 const on=(arr,e)=>{if(e<=0)return;gl.uniform1f(u.emis,e);arr.forEach(m=>draw(m,bodyM));};
 const led=!!LEDS[id],key=st.key||c,lamp=(k,v)=>led?(v?1:0):warmUp(key,k,v);
 // lm: درجة زر الإنارة (1 LED، 2 ضباب، 3 خافت، 4 عالي)؛ السيارات الأخرى بلا lm تبقى على الخافت
 const lm=st.high?4:st.lm!==undefined?st.lm:st.lights?3:0,halo=!!SIG[id].halo;
 on(c.lights.head,!lm?0:lm===4?2:halo&&lm<3?.55:1.6);on(c.lights.hi,lm===4?2:lm===3?1.2:0);
 const br=lamp('b',st.brake),base_=st.lights?.95:0;on(c.lights.tail,br>.3?Math.max(base_,1.75*br):base_);on(c.lights.stop,br>.3?1.1*br:0);
 // وضع US/ES: الإشارة الأمامية تبقى مضاءة، وأثناء الغمز تنطفئ وتشتعل عاديا
 for(const[arr,act,k]of[[c.lights.indL,st.indL,'l'],[c.lights.indR,st.indR,'r']]){
  if(led){const n=act?ledSegs():0;for(const m of arr){const e=act?(m.seg<n?1.8:0):(st.us&&m.front?.9:0);if(e){gl.uniform1f(u.emis,e);draw(m,bodyM);}}}
  else{const v=act?halLevel():0;for(const m of arr){const e=act?(v>.3?1.7*v:0):(st.us&&m.front?.9:0);if(e){gl.uniform1f(u.emis,e);draw(m,bodyM);}}}}
 on(c.lights.fogL,fogOn(st,st.indL)?1.6:0);on(c.lights.fogR,fogOn(st,st.indR)?1.6:0);
 const rv=lamp('v',st.rev);on(c.lights.rev,rv>.3?1.5*rv:0);
}
const rimCache={};
function rimMesh(R){const k=(R*100|0)+'_'+rimColor.join();if(rimCache[k])return rimCache[k];const b=new Builder(),r=R*.66;
 for(let a=0;a<5;a++){const u=a/5*6.283,p=(rad,off,x)=>[x,Math.cos(u+off)*rad,Math.sin(u+off)*rad];b.quad(p(.05,-.5,.03),p(r,-.13,0),p(r,.13,0),p(.05,.5,.03),rimColor,10);}
 for(let a=0;a<18;a++){const u=a/18*6.283,v=(a+1)/18*6.283,p=(rad,t)=>[0,Math.cos(t)*rad,Math.sin(t)*rad];b.quad(p(r*.84,u),p(r,u),p(r,v),p(r*.84,v),rimColor,10);}
 return rimCache[k]=b.mesh();}
let rimColor=[.8,.82,.85];
let _sp=null;function spoilerMesh(){if(_sp)return _sp;const b=new Builder(),k=[.05,.05,.06];
 b.box(0,.22,0,.82,.05,.17,k,4);for(const s of[-.55,.55])b.box(s,-.02,0,.04,.25,.06,k,10);for(const s of[-.83,.83])b.box(s,.14,0,.02,.17,.2,k,10);return _sp=b.mesh();}

// نسخة خفيفة للزحمة: دمج النقاط المتقاربة (حوالي عُشر المثلثات)
const lightCache={};
// هل هذا المثلث من طلاء الهيكل؟ (يشمل الظلال المختلفة لنفس اللون حتى لا يتداخل لونان)
// لون الهيكل = أكبر مساحة لون ليست سوداء ولا زجاجا (الداكن لا يُختار إلا إذا لم يوجد غيره)
function pickPaint(P,C,I){const h={};let tot=0;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;if(Math.max(P[a+1],P[b+1],P[c+1])<300)continue;
  const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],ar=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);tot+=ar;
  const k=[C[a],C[a+1],C[a+2]].map(v=>Math.round(v/24)*24).join();h[k]=(h[k]||0)+ar;}
 const L=Object.entries(h).map(([k,v])=>[k.split(',').map(Number),v]).sort((a,b)=>b[1]-a[1]),best=L.find(([c,v])=>Math.max(...c)>=80&&v>tot*.08)||L.find(([c])=>Math.max(...c)>=60)||L[0];return best[0].map(v=>Math.min(255,v));}
const paintTri=(P,C,i,y,paint)=>{const mx=Math.max(...paint),sat=(mx-Math.min(...paint))/(mx||1);
 if(sat>.45)return y>.14&&isPaint(C[i*3],C[i*3+1],C[i*3+2],paint);
 return y>.28&&!(y<.64&&Math.abs(P[i*3])>600&&Math.abs(C[i*3]-paint[0])>45)&&isPaint(C[i*3],C[i*3+1],C[i*3+2],paint);};
function isPaint(r,g,b,paint){const near=Math.abs(r-paint[0])<46&&Math.abs(g-paint[1])<46&&Math.abs(b-paint[2])<46;if(near)return true;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=(mx-mn)/(mx||1),px=Math.max(...paint),pn=Math.min(...paint),ps=(px-pn)/(px||1);
 if(ps<.25)return sat<.22&&mx>Math.max(80,px*.45);
 const hue=(r,g,b)=>Math.atan2(1.732*(g-b),2*r-g-b);let d=Math.abs(hue(r,g,b)-hue(...paint));if(d>Math.PI)d=6.283-d;return sat>.3&&mx>45&&d<.4;}
function lightMesh(id){if(lightCache[id])return lightCache[id];const m=MODELS_LO[id],P=un64(m.p,Int16Array),C=un64(m.c,Uint8Array),I=un64(m.i,m.w?Uint32Array:Uint16Array),G=230;
 const cl=new Map(),of=[];for(let i=0;i<P.length/3;i++){const k=Math.round(P[i*3]/G)+','+Math.round(P[i*3+1]/G)+','+Math.round(P[i*3+2]/G);let c=cl.get(k);if(!c)cl.set(k,c={x:0,y:0,z:0,n:0});c.x+=P[i*3];c.y+=P[i*3+1];c.z+=P[i*3+2];c.n++;of[i]=c;}
 const paint=pickPaint(P,C,I),b=new Builder(),seen=new Set(),ids=new Map();
 const id_=c=>{let v=ids.get(c);if(v===undefined)ids.set(c,v=ids.size);return v;},pt=c=>[c.x/c.n/1000,c.y/c.n/1000,c.z/c.n/1000];
 for(let t=0;t<I.length;t+=3){const a=of[I[t]],c=of[I[t+1]],d=of[I[t+2]];if(a===c||c===d||a===d)continue;const k=[id_(a),id_(c),id_(d)].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);
  const i=I[t],isP=paintTri(P,C,i,P[i*3+1]/1000,paint);
  b.tri(pt(a),pt(c),pt(d),[C[i*3]/255,C[i*3+1]/255,C[i*3+2]/255],isP?4:0);}
 const mesh=b.mesh();flatNormals(mesh,b);return lightCache[id]=mesh;}
