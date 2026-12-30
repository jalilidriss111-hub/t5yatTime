'use strict';
// ===== الدخلات الجانبية من طريق التجوال: مقام الشهيد، وبني تامو ← الشريعة =====
window.SIDE=(()=>{
const SL=160,HW=10,ASPH=[.19,.2,.23],WHITE=[.93,.93,.9],RED=[.72,.33,.2],STEEL=[.62,.64,.68],GREEN=[.04,.36,.18],BLUE=[.08,.3,.68];
const WALL=[[.95,.93,.88],[.91,.86,.75],[.87,.83,.75],[.97,.97,.95],[.77,.62,.46],[.95,.93,.88]];
const hash=n=>{let s=(n*7919+13)%2147483647;return()=>(s=(s*16807)%2147483647)/2147483647;};
let J=null,D=null,jW=null,ret=0,busy=false,msgAt='';
// ---- أماكن الدخلات على طريق الذهاب فقط ----
function exits(){const I=window.journeyInfo&&journeyInfo();if(!W||!W.journey||W.rev||!I)return[];
 const g=k=>I.segs.find(x=>x.k===k),a=g('algiers'),b=g('blida');
 return[{id:'maqam',s:Math.round(a.s0+Math.min(600,(a.s1-a.s0)*.5)),t:'مقام الشهيد'},{id:'chrea',s:b.s0+1200,t:'بني تامو - الشريعة'}];}
const gap=s=>exits().some(e=>s>e.s-204&&s<e.s+100);
const skip=(s,lat)=>lat>0&&lat<75&&exits().some(e=>s>e.s-240&&s<e.s+160);
function text(b,t,px,py,w,h,at){const c=document.createElement('canvas');c.width=256;c.height=32;const g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';
 let f=28;do{g.font='bold '+f+'px sans-serif';f--;}while(g.measureText(t).width>250&&f>10);g.fillText(t,128,17);const d=g.getImageData(0,0,256,32).data;
 for(let y=0;y<32;y++)for(let x=0;x<256;){if(d[(y*256+x)*4+3]<100){x++;continue;}let e=x;while(e<256&&d[(y*256+e)*4+3]>=100)e++;
  const u0=px+x/256*w,u1=px+e/256*w,v0=py-y/32*h,v1=py-(y+1)/32*h;b.quad(at(u0,v1),at(u1,v1),at(u1,v0),at(u0,v0),[.97,.98,.97],6);x=e;}}
const mk=b=>{if(!b.n)return null;const m=b.mesh();flatNormals(m,b);return m;};
// لافتة فوق النصف الأيمن من الطريق (تُقرأ من جهة القدوم)
function gantry(b,s,l0,l1,t,sub,col){const at=(s_,lat,y)=>{const r=roadAt(s_,lat);return[r.x,r.y+y,r.z];},r0=roadAt(s,0),mid=(l0+l1)/2,half=(l1-l0)/2;
 for(const l of[l0-.6,l1+.6]){const r=roadAt(s,l);b.box(r.x,r.y,r.z,.16,8.6,.16,STEEL,10,r0.yaw);}
 b.quad(at(s,l0,5.6),at(s,l1,5.6),at(s,l1,8.6),at(s,l0,8.6),col,9);
 text(b,t,mid-half*.92,8.4,half*1.84,1.55,(u,y)=>at(s-.15,u,y));text(b,sub,mid-half*.7,6.8,half*1.4,1.1,(u,y)=>at(s-.15,u,y));}
// ---- منحدر الخروج واللافتات في طريق التجوال ----
let ramps=null,rampsW=null;
function buildRamps(){return exits().map(e=>{const b=new Builder(),at=(s,lat,y)=>{const r=roadAt(s,lat);return[r.x,r.y+y,r.z];};
 const edge=s=>s<e.s-200?21.5:s<e.s-60?21.5+(s-(e.s-200))/140*12.5:34;
 for(let s=e.s-200;s<e.s+80;s+=4){const a=edge(s),c=edge(s+4);
  b.quad(at(s,21.4,.012),at(s,a,.012),at(s+4,c,.012),at(s+4,21.4,.012),ASPH,1);
  b.quad(at(s,a-.3,.045),at(s,a,.045),at(s+4,c,.045),at(s+4,c-.3,.045),WHITE,9);
  b.quad(at(s,a+.4,.5),at(s+4,c+.4,.5),at(s+4,c+.4,1),at(s,a+.4,1),[.74,.77,.81],10);}
 for(let s=e.s-50;s<e.s+50;s+=18){for(const d of[-1,1])b.quad(at(s,27.5,.05),at(s+7,27.5+d*3.2,.05),at(s+9,27.5+d*3.2,.05),at(s+2.4,27.5,.05),WHITE,9);}
 gantry(b,e.s-220,13,21,e.t,'بعد 200 متر ↗',e.id==='maqam'?BLUE:GREEN);gantry(b,e.s-20,22,33,e.t,'دخلة ↗',e.id==='maqam'?BLUE:GREEN);
 return{s:e.s,m:mk(b)};});}
// ---- بيانات العالم الجانبي ----
const bin=(s,T_)=>{const a=un64(s,Uint8Array);return new T_(a.buffer,a.byteOffset,a.byteLength/T_.BYTES_PER_ELEMENT);};
function dataChrea(){const d=SIDE_DATA,pts=bin(d.p,Float32Array),n=d.n,P=[],Y=[];for(let i=0;i<n;i++){P.push([pts[i*3],pts[i*3+1]]);Y.push(pts[i*3+2]);}
 const gk=bin(d.gk,Int16Array),gy=bin(d.gy,Int16Array),gc=bin(d.gc,Uint8Array),gi=bin(d.gi,Uint16Array),G=new Map(),byChunk=[];
 for(let k=0;k<gi.length;k++){G.set(gk[k*2]+','+gk[k*2+1],k);(byChunk[gi[k]]||(byChunk[gi[k]]=[])).push([gk[k*2],gk[k*2+1]]);}
 const v=(x,z)=>{const k=G.get(x+','+z);return k===undefined?null:{p:[x*d.cell,gy[k]/10,z*d.cell],c:[gc[k*3]/255,gc[k*3+1]/255,gc[k*3+2]/255]};};
 const bld=[];for(const b of d.b)(bld[(b[6]/40)|0]||(bld[(b[6]/40)|0]=[])).push(b);
 const sn=bin(d.snow,Float32Array),L=d.legAt*4,end=(n-1)*4;
 return{P,Y,v,byChunk,bld,cell:d.cell,snow:i=>sn[Math.max(0,Math.min(n-1,i|0))],town:s=>s<L,
  signs:[[120,'بني تامو ترحب بكم','الشريعة 28 كم'],[2600,'بني تامو','البليدة ← الشريعة',BLUE],[L-200,'البليدة','الشريعة 18 كم'],[L+2500,'الحظيرة الوطنية للشريعة','حافظوا على الطبيعة'],
   [L+(sn.findIndex((x,i)=>i>d.legAt&&x>.25)-d.legAt)*4,'طريق الثلج','سوق بحذر',BLUE],[end-2500,'الشريعة','محطة التزلج ↑'],[end-300,'ترجعو للطريق السيار','تهلاو',BLUE]]};}
function dataMaqam(){const P=[],Y=[];let x=0,z=0,psi=0;const R=125,arc=R*3.49,n=Math.round((600+arc+700)/4);let cx=0,cz=0;
 for(let i=0;i<n;i++){const s=i*4;P.push([x,z]);const k=Math.max(0,Math.min(1,s/600));Y.push(34*k*k*(3-2*k)*Math.min(1,(n*4-s)/600));
  if(i===150){cx=x-Math.cos(psi)*R;cz=z+Math.sin(psi)*R;}if(s>=600&&s<600+arc)psi-=4/R;else if(s<600)psi=.14*Math.sin(s/600*6.283);x+=Math.sin(psi)*4;z+=Math.cos(psi)*4;}
 const cell=20,byChunk=[],seen=new Map();
 for(let i=0;i<n;i+=4){const gx=Math.round(P[i][0]/cell),gz=Math.round(P[i][1]/cell);for(let a=-16;a<=16;a++)for(let b=-16;b<=16;b++){const key=(gx+a)+','+(gz+b);if(a*a+b*b>256||seen.has(key))continue;
   const X=(gx+a)*cell,Z=(gz+b)*cell;let best=1e9,y=0,low=1e9,j0=0;for(let j=0;j<n;j+=3){const q=(P[j][0]-X)**2+(P[j][1]-Z)**2;if(q<best){best=q;y=Y[j];j0=j;}if(q<34*34)low=Math.min(low,Y[j]);}
   const d=Math.sqrt(best),dc=Math.hypot(X-cx,Z-cz);let h=Math.min(y,low)-.8-Math.max(0,d-60)*.07;if(dc<R-34)h=Math.max(h,Y[150]-.8+Math.max(0,1-dc/(R-34))*3);
   const g=dc<70?[.78,.74,.66]:[[.3,.46,.22],[.36,.5,.24],[.62,.58,.5]][Math.abs(a*7+b*3)%3];seen.set(key,{p:[X,h,Z],c:g});(byChunk[(j0/40)|0]||(byChunk[(j0/40)|0]=[])).push([gx+a,gz+b]);}}
 return{P,Y,v:(x,z)=>seen.get(x+','+z),byChunk,bld:[],cell,snow:()=>0,town:()=>true,monument:{x:cx,z:cz,y:Y[150]-6,r:R},
  signs:[[90,'رياض الفتح','مقام الشهيد ↑',BLUE],[520,'مقام الشهيد','المجد والخلود لشهدائنا'],[n*4-280,'ترجعو للطريق السيار','تهلاو',BLUE]]};}
// ---- بناء قطعة من العالم الجانبي ----
const clear=(x,z,r)=>{const H=J.hash,cx=Math.floor(x/48),cz=Math.floor(z/48);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const n of H.get((cx+i)+','+(cz+j))||[]){const p=D.P[n];if((p[0]-x)**2+(p[1]-z)**2<r*r)return false;}return true;};
function groundY(x,z){const c=D.cell,i=Math.floor(x/c),j=Math.floor(z/c),a=D.v(i,j),b=D.v(i+1,j),d=D.v(i,j+1),e=D.v(i+1,j+1);if(!a||!b||!d||!e)return null;const u=x/c-i,v=z/c-j;return(a.p[1]*(1-u)+b.p[1]*u)*(1-v)+(d.p[1]*(1-u)+e.p[1]*u)*v;}
function buildChunk(k){
 const c=W.chunks[k],s0=k*SL,s1=Math.min(W.len-4,s0+SL),b=new Builder(),t=new Builder(),h=new Builder(),rnd=hash(k+3),det=Q().detail,lamps=[];
 const at=(s,lat,y)=>{const r=roadAt(s,lat);return[r.x,r.y+y,r.z];};
 for(let s=s0;s<s1;s+=4){const i=s/4,sn=D.snow(i),band=(u,v,y,col,m)=>b.quad(at(s,u,y),at(s,v,y),at(s+4,v,y),at(s+4,u,y),col,m);
  const verge=sn>.3?[.88,.9,.94]:[.4,.38,.34];
  band(-HW,HW,0,ASPH,1);
  for(const d of[-1,1]){band(d*9.15,d*9.4,.02,WHITE,9);band(d*.75,d*.98,.02,[.96,.75,.15],9);if(i%3<2)band(d*4.72,d*4.96,.02,WHITE,9);
   band(d*HW,d*12.6,-.01,verge,sn>.3?0:10);b.quad(at(s,d*12.6,-.015),at(s,d*18,-1.7),at(s+4,d*18,-1.7),at(s+4,d*12.6,-.015),sn>.3?[.9,.92,.96]:[.42,.45,.24],0);
   for(const[y0,y1]of[[.45,.7],[.82,1.02]])b.quad(at(s,d*9.9,y0),at(s+4,d*9.9,y0),at(s+4,d*9.9,y1),at(s,d*9.9,y1),[.74,.77,.81],10);
   const p=at(s,d*9.97,0);b.box(p[0],p[1],p[2],.07,1,.07,[.4,.42,.46],10);
   if(i%4===0){const r=at(s,d*9.8,.86);b.box(r[0],r[1],r[2],.04,.12,.09,d>0?[1,.55,.1]:[.92,.94,1],6);}
   b.quad(at(s,d*.42,0),at(s+4,d*.42,0),at(s+4,d*.17,.55),at(s,d*.17,.55),i%2?[.73,.72,.68]:[.69,.68,.65],0);}
  band(-.17,.17,.55,[.8,.79,.75],0);
  if(D.town(s)&&i%12===5){const r=roadAt(s,0),p=[r.x,r.y,r.z];b.box(p[0],p[1],p[2],.16,9,.16,[.42,.44,.48],10,r.yaw);
   for(const d of[-1,1]){const m=at(s,d*1.6,9),l=at(s,d*3.2,8.86);b.box(m[0],m[1],m[2],.09,.14,1.65,[.42,.44,.48],10,r.yaw);b.box(l[0],l[1],l[2],.3,.18,.42,[1,.9,.65],6,r.yaw);lamps.push({p:l,i,g:r.y});}}}
 const tree=(x,y,z,sz,sn)=>{const g=[.14+rnd()*.08,.31+rnd()*.12,.14],R=2.3*sz;t.box(x,y-.3,z,.2*sz,2*sz,.2*sz,[.34,.25,.16],0);
  for(let lv=0;lv<3;lv++){const r=(2.3-lv*.55)*sz,hh=y+(1.1+lv*1.25)*sz,col=sn>.3?g.map((v,n)=>v+(.93-v)*Math.min(1,sn*(.25+lv*.33))):g;
   for(let a=0;a<6;a++){const u=a*1.0472,w=u+1.0472;t.tri([x+Math.cos(u)*r,hh,z+Math.sin(u)*r],[x+Math.cos(w)*r,hh,z+Math.sin(w)*r],[x,hh+2.1*sz,z],col,8);}}};
 // الأرض والأشجار
 const cell=D.cell;
 for(const[i,j]of D.byChunk[k]||[]){const a=D.v(i,j),e=D.v(i+1,j),f=D.v(i+1,j+1),g=D.v(i,j+1);if(!e||!f||!g)continue;
  let col=[0,1,2].map(n=>(a.c[n]+e.c[n]+f.c[n]+g.c[n])/4);const white=col[0]>.55&&col[2]>.55;
  // ألوان القمر الصناعي باهتة: نقويو الخضرة والتربة
  if(!white&&!D.monument){const m=(col[0]+col[1]+col[2])/3;col=[m+(col[0]-m)*1.5,(m+(col[1]-m)*1.5)*1.08,(m+(col[2]-m)*1.5)*.82];}b.quad(a.p,e.p,f.p,g.p,col,white?0:3);
  const forest=col[1]>col[0]*1.02&&col[1]<.62;
  if(!D.monument&&(forest||white)){const m=[1,2,3,4][det];for(let n=0;n<m;n++){if(rnd()>(white?.3:.75))continue;const x=a.p[0]+rnd()*cell,z=a.p[2]+rnd()*cell;if(!clear(x,z,19))continue;const y=groundY(x,z),r=Math.max(0,k*40);if(y!==null)tree(x,y,z,.8+rnd()*.8,D.snow(k*40+20));}}
  else if(rnd()<(D.monument?.14:.04)){const x=a.p[0]+rnd()*cell,z=a.p[2]+rnd()*cell;if(clear(x,z,19)&&!(D.monument&&Math.hypot(x-D.monument.x,z-D.monument.z)<85)){const y=groundY(x,z);if(y!==null)tree(x,y,z,.7+rnd()*.6,D.snow(k*40+20));}}}
 // المباني
 const house=(x,z,hx,hz,ang,H,col,red)=>{const ax=Math.cos(ang),az=Math.sin(ang),p=(u,v,y)=>[x+ax*u-az*v,y,z+az*u+ax*v],C=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]];
  let lo=1e9,hi=-1e9;for(const[u,v]of[...C,[0,0],[0,-hz],[0,hz],[-hx,0],[hx,0]]){const q=p(u,v,0);if(!clear(q[0],q[2],16))return;const y=groundY(q[0],q[2]);if(y===null)return;lo=Math.min(lo,y);hi=Math.max(hi,y);}
  const top=hi+H,snowy=D.snow(k*40+20)>.3,roof=snowy?[.93,.95,.99]:RED;
  for(let e=0;e<4;e++){const m=C[e],n=C[(e+1)%4];h.quad(p(m[0],m[1],lo-.5),p(n[0],n[1],lo-.5),p(n[0],n[1],top),p(m[0],m[1],top),col,18);}
  if(red){const r=top+2.4;h.quad(p(-hx,-hz,top),p(hx,-hz,top),p(hx*.6,0,r),p(-hx*.6,0,r),roof,0);h.quad(p(hx,hz,top),p(-hx,hz,top),p(-hx*.6,0,r),p(hx*.6,0,r),roof,0);h.tri(p(hx,-hz,top),p(hx,hz,top),p(hx*.6,0,r),roof,0);h.tri(p(-hx,hz,top),p(-hx,-hz,top),p(-hx*.6,0,r),roof,0);}
  else h.quad(p(-hx,-hz,top),p(hx,-hz,top),p(hx,hz,top),p(-hx,hz,top),snowy?roof:[.8,.77,.7],0);};
 (D.bld[k]||[]).forEach((a,n)=>house(a[0],a[1],a[2],a[3],a[4],a[5],WALL[n%6],a[5]<10&&n%3<2));
 // نعمرو الطريق: ديار بيضاء في المدينة وشاليهات في الشريعة
 const chalet=!D.town(s0)&&(s1>W.len-2600||D.snow(k*40)>.6&&k%5===0);
 if(D.town(s0)||chalet)for(let s=s0+8;s<s1;s+=chalet?36:D.monument?22:26)for(const d of[-1,1]){if(rnd()<(chalet?.45:.15))continue;const r=roadAt(s,d*(27+rnd()*(chalet?18:42)));
  if(D.monument&&Math.hypot(r.x-D.monument.x,r.z-D.monument.z)<D.monument.r+95)continue;
  house(r.x,r.z,chalet?4:5+rnd()*3,chalet?3.5:4+rnd()*2,r.yaw+rnd()*.3-.15,chalet?3.5:6+rnd()*9,chalet?[.55,.36,.22]:WALL[(rnd()*6)|0],chalet||rnd()<.5);}
 // لافتات
 for(const g of D.signs){const s=g[0];if(s>=s0&&s<s1)gantry(h,s,1.6,9.2,g[1],g[2],g[3]||GREEN);}
 c.m=mk(b);c.mt=mk(t);c.mh=mk(h);c.lamps=lamps;c.on=true;W.lamps=W.lamps.concat(lamps);}
function drop(c){for(const m of[c.m,c.mt,c.mh])if(m)freeMesh(m);if(c.lamps){const S=new Set(c.lamps);W.lamps=W.lamps.filter(l=>!S.has(l));}c.m=c.mt=c.mh=c.lamps=null;c.on=false;}
function stream(s,all){const cur=(s/SL)|0,ahead=Math.min(14,Math.ceil((Q().dist+200)/SL)),n=W.chunks.length,a=Math.max(0,cur-2),b=Math.min(n-1,cur+ahead);
 for(let k=0;k<n;k++)if(W.chunks[k].on&&(k<a-1||k>b+2))drop(W.chunks[k]);
 for(let k=a;k<=b;k++)if(!W.chunks[k].on){buildChunk(k);if(!all)return;}}
// مقام الشهيد من المجسم
function monument(){const m=D.monument,v=bin(MAQAM,Int16Array),b=new Builder(),S=1.05;
 for(let i=0;i<v.length;i+=9){const p=j=>[m.x+v[i+j]/100*S,m.y+v[i+j+1]/100*S,m.z+v[i+j+2]/100*S];b.tri(p(0),p(3),p(6),[.62,.5,.36],0);}
 for(let a=0;a<36;a++){const u=a/36*6.2832,w=(a+1)/36*6.2832,p=(t,r,y)=>[m.x+Math.cos(t)*r,m.y+y,m.z+Math.sin(t)*r];
  b.quad(p(u,0,.2),p(w,0,.2),p(w,50,8),p(u,50,8),a%2?[.66,.6,.5]:[.56,.5,.4],0);b.quad(p(u,50,8),p(w,50,8),p(w,56,-4),p(u,56,-4),[.7,.66,.58],0);}
 return{x:m.x,z:m.z,m:mk(b),mt:null,mh:null,M:T(0,0,0)};}
// ---- الدخول والخروج ----
function world(id){D=id==='maqam'?dataMaqam():dataChrea();const n=D.P.length,P_=D.P,Tn=[],Nr=[];
 for(let i=0;i<n;i++){const a=P_[Math.max(0,i-1)],b=P_[Math.min(n-1,i+1)],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;Tn.push([x/l,z/l]);Nr.push([-z/l,x/l]);}
 J={hash:new Map()};P_.forEach((p,i)=>{const k=Math.floor(p[0]/48)+','+Math.floor(p[1]/48);if(!J.hash.has(k))J.hash.set(k,[]);J.hash.get(k).push(i);});
 const len=(n-1)*4,chunks=[];for(let k=0;k<Math.ceil(len/SL);k++){const p=P_[Math.min(n-1,k*40+20)];chunks.push({x:p[0],z:p[1],m:null,mt:null,mh:null,M:T(0,0,0),on:false});}
 return{id:'side',side:id,detail:jW.detail,info:Object.assign({},jW.info,{loop:0,free:1,park:0,name:id==='maqam'?'مقام الشهيد':'بني تامو ← الشريعة'}),P:P_,Y:D.Y,T:Tn,Nr,N:n,chunks,lamps:[],bumps:[],len,period:len,nocp:1,hi:8.8,lo:1.35};}
let mon=null;
function spawn(s){const r=roadAt(s,2.9),st=P.st;st.x=r.x;st.z=r.z;st.psi=camYaw=r.yaw;const v=Math.min(18,Math.max(0,st.speed||0));st.vx=Math.sin(r.yaw)*v;st.vz=Math.cos(r.yaw)*v;st.r=0;
 P.s=s;P.lat=2.9;P.idx=r.i;P.y=r.y;parts.length=0;skids.length=0;P['k-0.72']=P['k0.72']=null;initTraffic(Math.round(Q().traffic*save.set.traffic*1.3),s);
 if(W.side&&EV){EV.cpOn=false;EV.bus=false;EV.stopS=-1e5;}}
function go(f){busy=true;const box=$('#load');box.hidden=false;box.innerHTML='تخياط تايم<small>…</small>';setTimeout(()=>{try{f();}finally{box.hidden=true;busy=false;}},40);}
async function enter(id,back){if(busy||!W||!W.journey)return;busy=true;try{await LD.load('side_data.js');}catch(e){busy=false;return;}
 go(()=>{jW=W;ret=back;W=world(id);W.journey=0;if(D.monument){mon=monument();}
  stream(14,true);spawn(14);msgs.push({t:3.5,s:'مرحبا بيك في '+W.info.name});});}
function unload(){if(!W||!W.side)return;for(const c of W.chunks)if(c.on)drop(c);if(mon){freeMesh(mon.m);mon=null;}W=jW;D=J=null;}
function back(){go(()=>{unload();journeyStream(ret);spawn(ret);msgs.push({t:3,s:'رجعت للطريق السيار'});});}
const bw=buildWorld;buildWorld=function(id,q){unload();return bw(id,q);};
const sm=sim;sim=function(dt){
 if(busy)return;
 if(game.on&&W.journey&&!W.rev){let hi=20;for(const e of exits()){const d=P.s-e.s;if(d>-200&&d<130){const open=d<-60?20+(d+200)/140*13:d<60?33:33-(d-60)/70*13;hi=Math.max(hi,open);
     if(d<-120&&msgAt!==e.id){msgAt=e.id;msgs.push({t:3.5,s:'↗ دخلة '+e.t+': شد اليمين'});}
     if(d>-50&&d<60&&P.lat>23.5){enter(e.id,e.s+150);return;}}}W.hi=hi;}
 if(game.on&&W.side){const n=W.chunks.length,cur=(P.s/SL)|0,a=Math.max(0,cur-2),b=Math.min(n-1,cur+Math.min(14,Math.ceil((Q().dist+200)/SL)));
  for(let k=0;k<n;k++)if(W.chunks[k].on&&(k<a-1||k>b+2))drop(W.chunks[k]);for(let k=a;k<=b;k++)if(!W.chunks[k].on){buildChunk(k);break;}
  if(P.s>W.len-60){back();return;}}
 sm(dt);};
// منحدرات الخروج تُرسم فوق طريق التجوال
function draw(){const u=main3.u,I=T(0,0,0);
 // المقام بضباب خفيف باش يبان من بعيد
 if(W.side&&mon){const fd=gl.getUniform(main3.p,u.fogD);gl.uniform1f(u.fogD,fd*.3);gl.uniform1f(u.backK,0);drawMesh(u,mon.m,I);gl.uniform1f(u.fogD,fd);gl.uniform1f(u.backK,1);}
 if(!W.journey||W.rev){return;}if(!ramps||rampsW!==W){if(ramps)ramps.forEach(r=>freeMesh(r.m));ramps=buildRamps();rampsW=W;}
 for(const r of ramps)if(P.s>r.s-800&&P.s<r.s+200)drawMesh(u,r.m,I);}
const xd=XTRA.draw;XTRA.draw=function(E,eye,q){draw();return xd.call(XTRA,E,eye,q);};
// ندف الثلج في جبال الشريعة
const flakes=Array.from({length:260},()=>[Math.random(),Math.random(),Math.random()]);
const xl=XTRA.lights;XTRA.lights=function(add){xl.call(XTRA,add);if(!W.side||!D||D.snow(P.idx)<.2)return;const n=flakes.length*Math.min(1,D.snow(P.idx)*1.3)|0,st=P.st,f=Math.sin(camYaw),g=Math.cos(camYaw);
 for(let i=0;i<n;i++){const[a,b,c]=flakes[i],y=((b-time*(.12+c*.06))%1+1)%1,x=(a-.5)*30+Math.sin(time*1.3+i)*.5,z=4+c*26;sprite(add,[st.x+f*z-g*x,P.y+y*10,st.z+g*z+f*x],[.85,.88,.95],.7,.07);}};
return{gap,skip,enter,exits,back};
})();
