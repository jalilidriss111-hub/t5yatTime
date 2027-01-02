'use strict';
// ===== الشرق: طرقات حقيقية 1:1 (من OSM) حول المعالم، وتتساق =====
(()=>{
const LAT0=250;
const ALL={setif:()=>EAST.S0+EDATA.at.setif,bridge:()=>EAST.S0+EDATA.at.constantine,mosque:()=>EAST.S0+EDATA.at.constantine+950,annaba:()=>EAST.S0+EDATA.at.annaba+250,
 bouira:()=>EAST.S0+EDATA.at.bouira,bordj:()=>EAST.S0+EDATA.at.bordj,
 blida:()=>EAST.S0+CDATA.at.blida,chiffa:()=>EAST.S0+CDATA.at.chiffa+250,medea:()=>EAST.S0+CDATA.at.medea+250,berrouaghia:()=>EAST.S0+CDATA.at.berrouaghia,bahbah:()=>EAST.S0+CDATA.at.bahbah+500,djelfa:()=>EAST.S0+CDATA.at.djelfa};
const ROUTE={1:['bouira','bordj','setif','annaba'],2:['blida','chiffa','medea','berrouaghia','bahbah','djelfa']};
const keys=()=>on()?ROUTE[+W.east]:[];
// بوابة بين الشرق والوسط (RN18 في الواقع)
const LINK={bouira:['berrouaghia',2,'البرواقية - المدية (الوسط)'],berrouaghia:['bouira',1,'البويرة (الشرق)']};
const linkOn=()=>!save.race.trip&&!(window.T5YAT_MP_API&&T5YAT_MP_API.mp);
const NAME={setif:'عين الفوارة',bridge:'جسر سيدي مسيد',mosque:'مسجد الأمير عبد القادر',annaba:'كنيسة القديس أوغستين',
 bouira:'وسط البويرة',bordj:'وسط برج بوعريريج',blida:'ساحة أول نوفمبر - البليدة',chiffa:'مضيق الشفة',medea:'وسط المدية',berrouaghia:'وسط البرواقية',bahbah:'حاسي بحبح',djelfa:'وسط الجلفة'};
const on=()=>window.CITYD&&W&&W.journey&&!!ROUTE[+W.east];

const near=(s,d)=>on()&&d>0&&keys().some(k=>Math.abs(s-ALL[k]())<500);
// إطار صلب: u على طول الطريق، v على اليمين
function frame(F,A){const o=F(A,0),f=F(A+10,0),q=F(A,10),L=Math.hypot(f.x-o.x,f.z-o.z);return{o,tx:(f.x-o.x)/L,tz:(f.z-o.z)/L,rx:(q.x-o.x)/10,rz:(q.z-o.z)/10};}
const xz=(M,u,v)=>[M.o.x+M.tx*u+M.rx*v,M.o.z+M.tz*u+M.rz*v];
// الحي المبني مرة وحدة: قطع الطريق بإحداثيات العالم + وصلة المدخل
let cache={},cw=null;
function district(k,F){if(cw!==W){cache={};cw=W;}if(cache[k])return cache[k];
 const A=ALL[k](),M=frame(F,A),hw=[];for(let s=A-700;s<=A+700;s+=8){const r=F(s,0);hw.push([r.x,r.z]);}
 const far=p=>hw.every(q=>(q[0]-p[0])**2+(q[1]-p[1])**2>56*56);
 const seg=[];for(const[u,v,u2,v2,w,t]of CITYD[k]){const a=xz(M,u,v),b=xz(M,u2,v2);if(far(a)&&far(b))seg.push({a,b,w,t,u:(u+u2)/2,k:[u+','+v,u2+','+v2],uv:[[u,v],[u2,v2]]});}
 // المدخل يتوصل بأقرب نقطة من أكبر شبكة متصلة
 const G=new Map(),add=(x,y)=>{(G.get(x)||G.set(x,[]).get(x)).push(y);};for(const s of seg){add(s.k[0],s.k[1]);add(s.k[1],s.k[0]);}
 const seen=new Set();let big=[];for(const n of G.keys()){if(seen.has(n))continue;const c=[n];seen.add(n);for(let i=0;i<c.length;i++)for(const m of G.get(c[i]))if(!seen.has(m)){seen.add(m);c.push(m);}if(c.length>big.length)big=c;}
 let best=null;for(const n of big){const[u,v]=n.split(',').map(Number),d=Math.hypot(u,v-48);if(!best||d<best.d)best={u,v,d};}
 if(best){const a=xz(M,0,46),b=xz(M,best.u,best.v);seg.push({a,b,w:9,t:3,u:best.u/2});}
 // البوابة: أبعد عقدة في اتجاه المدينة الأخرى
 let portal=null;const dir=window.CITYL&&CITYL[k];if(dir)for(const n of big){const[u,v]=n.split(',').map(Number),q=u*dir[0]+(v-250)*dir[1];if(!portal||q>portal.q){const s=seg.find(x=>x.k&&(x.k[0]===n||x.k[1]===n));portal={q,p:xz(M,u,v),u,s};}}
 return cache[k]={A,M,seg,portal,far,hw};}
// قطع الأوتوروت لي فيها الحي لازم تبقى مرسومة كي تكون قريب منو
function keep(c){if(!on()||typeof P==='undefined'||!P)return false;
 for(const k of keys()){if(Math.abs(P.s-ALL[k]())>700)continue;const o=district(k,roadAt).M.o;if((c.x-o.x)**2+(c.z-o.z)**2<600*600)return true;}
 return false;}
// موضع السيارة داخل الحي: s على طول الأوتوروت و lat البعد عليه
function locate(x,z){if(!on()||W.rev)return null;
 for(const k of keys()){if(Math.abs(P.s-ALL[k]())>700)continue;const D=district(k,roadAt),M=D.M,dx=x-M.o.x,dz=z-M.o.z,det=M.tx*M.rz-M.tz*M.rx,u=(dx*M.rz-dz*M.rx)/det,v=(M.tx*dz-M.tz*dx)/det;
  if(Math.abs(u)<470&&v>60&&v<660&&D.hw.every(q=>(q[0]-x)**2+(q[1]-z)**2>2500))return{s:D.A+u,lat:v};}
 return null;}
// واش البلاصة فارغة من الطرقات (باش الجبال ما تغطيهمش)
function free(c,s,lat,r){for(const k of keys()){if(Math.abs(s-ALL[k]())>700)continue;const D=district(k,c.F),p=c.F(s,lat);
  for(const g of D.seg){const[ax,az]=g.a,dx=g.b[0]-ax,dz=g.b[1]-az,t=Math.max(0,Math.min(1,((p.x-ax)*dx+(p.z-az)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(p.x-ax-dx*t,p.z-az-dz*t)<r+g.w/2)return false;}}
 return true;}
// المباني الحقيقية: ترمي لي تجي فوق طريق ولا فوق الأوتوروت
function houses(k,D){if(D.bl)return D.bl;const out=[];
 for(const[ht,flat,tri]of(window.CITYB&&CITYB[k])||[]){const p=[];let u=0,v=0;for(let i=0;i<flat.length;i+=2){u+=flat[i];v+=flat[i+1];p.push(xz(D.M,flat[i],flat[i+1]));}u/=p.length;v/=p.length;
  const m=xz(D.M,u,v),R=Math.max(...p.map(q=>Math.hypot(q[0]-m[0],q[1]-m[1])));if(!D.far(m))continue;
  const near=(q,g)=>{const[ax,az]=g.a,dx=g.b[0]-ax,dz=g.b[1]-az,t=Math.max(0,Math.min(1,((q[0]-ax)*dx+(q[1]-az)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(q[0]-ax-dx*t,q[1]-az-dz*t)<g.w/2+.2;};
  if(D.seg.some(g=>near(m,g)||p.some((q,i)=>{const e=p[(i+1)%p.length];return near(q,g)||near([(q[0]+e[0])/2,(q[1]+e[1])/2],g);})))continue;
  out.push({p,tri,ht,u});}
 return D.bl=out;}
const HC=[[.88,.82,.7],[.93,.9,.84],[.8,.68,.54],[.85,.76,.64],[.9,.86,.76],[.78,.74,.68]];
const COL=[[.17,.18,.2],[.18,.19,.21],[.2,.21,.23],[.21,.22,.24],[.23,.24,.25],[.28,.27,.26],[.3,.29,.28]];
function draw(J,c){if(!on())return;const{s0,s1,b,h,F}=c;
 for(const k of keys()){const A=ALL[k]();if(A<s0-520||A>=s1+520)continue;const D=district(k,F);
  houses(k,D).forEach((x,n)=>{const q=A+x.u;if(q<s0||q>=s1)return;const p=x.p,y=x.ht,col=HC[n%6],V=(i,h_)=>[p[i][0],h_,p[i][1]];
   for(let i=0;i<p.length;i++){const j=(i+1)%p.length;h.quad(V(i,0),V(j,0),V(j,y),V(i,y),col,21);}
   for(let i=0;i<x.tri.length;i+=3)h.tri(V(x.tri[i],y),V(x.tri[i+1],y),V(x.tri[i+2],y),n%3?[.68,.5,.4]:[.6,.6,.58],0);});
  if(!D.gr)D.gr=((window.GREEN&&GREEN[k])||[]).map(([t,f,tr])=>{const p=[];let u=0;for(let i=0;i<f.length;i+=2){u+=f[i];p.push(xz(D.M,f[i],f[i+1]));}return{t,p,tr,u:u/p.length};}).filter(g=>g.p.every(q=>D.far(q)));
  for(const g of D.gr){const q=A+g.u;if(q>=s0&&q<s1)GREENDRAW.one(b,h,g.t,g.p,g.tr);}
  for(const s of D.seg){const q=A+s.u;if(q<s0||q>=s1)continue;const[x,z]=s.a,[x2,z2]=s.b,L=Math.hypot(x2-x,z2-z)||1,nx=-(z2-z)/L*s.w/2,nz=(x2-x)/L*s.w/2,ex=(x2-x)/L*s.w*.3,ez=(z2-z)/L*s.w*.3,y=.09-s.t*.006;
   b.quad([x-ex+nx,y,z-ez+nz],[x2+ex+nx,y,z2+ez+nz],[x2+ex-nx,y,z2+ez-nz],[x-ex-nx,y,z-ez-nz],COL[s.t],1);
   if(s.t<=2&&L>4)b.quad([x+nx*.04,y+.01,z+nz*.04],[x2+nx*.04,y+.01,z2+nz*.04],[x2-nx*.04,y+.01,z2-nz*.04],[x-nx*.04,y+.01,z-nz*.04],[.93,.93,.9],9);}
  if(D.portal&&linkOn()&&A+D.portal.u>=s0&&A+D.portal.u<s1){const[x,z]=D.portal.p,g=D.portal.s,yaw=Math.atan2(g.b[0]-g.a[0],g.b[1]-g.a[1]),nx=Math.cos(yaw),nz=-Math.sin(yaw),G=[.06,.5,.28];
   for(const d of[-6,6])h.box(x+nx*d,0,z+nz*d,.5,6,.5,G,0,-yaw);
   h.quad([x-nx*6,4.6,z-nz*6],[x+nx*6,4.6,z+nz*6],[x+nx*6,6,z+nz*6],[x-nx*6,6,z-nz*6],G,0);
   h.quad([x-nx*5,.12,z-nz*5],[x+nx*5,.12,z+nz*5],[x+nx*5+nz,.12,z+nz*5-nx],[x-nx*5+nz,.12,z-nz*5-nx],[.95,.8,.1],9);}
  // جسر سيدي مسيد: العمودين والكوابل على الطريق الحقيقي
  if(k==='bridge'&&A>=s0&&A<s1){const M=D.M,P=(u,v,y)=>{const p=xz(M,u,v);return[p[0],y,p[1]];},a=LAT0-158.8,z=LAT0,mid=(a+z)/2,half=(z-a)/2,stone=[.78,.68,.5],cab=[.2,.22,.26],yy=l=>3+19*((l-mid)/half)**2;
   const yaw=Math.atan2(M.tx,M.tz);for(const l of[a,z])for(const u of[-7,7]){const p=xz(M,u,l);h.box(p[0],0,p[1],1.4,24,1.4,stone,0,-yaw);}
   for(const u of[-6,6])for(let l=a;l<z-1;l+=(z-a)/14){const e=l+(z-a)/14;h.quad(P(u,l,yy(l)),P(u,e,yy(e)),P(u,e,yy(e)+.5),P(u,l,yy(l)+.5),cab,0);h.quad(P(u,l,0),P(u,l+.2,0),P(u,l+.2,yy(l)),P(u,l,yy(l)),cab,0);}}}}
// إطار المعالم القديمة: نقطة (s0,lat0) تجي فوق الإحداثيات الحقيقية
function ctx(c,key,at0,lat0){if(!window.CITYD)return c;const A=ALL[key](),M=frame(c.F,A);
 const F=(s,lat)=>{const p=xz(M,s-at0,lat-lat0+LAT0);return{x:p[0],y:0,z:p[1],yaw:Math.atan2(M.tx,M.tz),i:0};};
 return Object.assign({},c,{rigid:1,F,at:(s,lat,y)=>{const r=F(s,lat);return[r.x,y,r.z];},box:(bb,s,lat,y,hl,hh,hs,col,m)=>{const r=F(s,lat);bb.box(r.x,y,r.z,hl,hh,hs,col,m||0,-r.yaw);},
  tree:(u,v,sz)=>{const r=F(u,v);c.tree(A,lat0,sz,r);}});}
// دخلات المدن
const spots=()=>keys().map(k=>({s:ALL[k](),w:50,t:NAME[k],city:1}));
let told=0;
// بعد البوابة: حط السيارة قدّام المدينة كي يتحمل الطريق الجديد
const place=k=>{if(!game.on||!W.journey)return;const s=ALL[k]()-320,lat=(W.lanes||[2.9])[0];journeyStream(s);const r=roadAt(s,lat);
 P.s=s;P.lat=lat;P.y=r.y;P.idx=r.i;P.st.x=r.x;P.st.z=r.z;P.st.psi=camYaw=r.yaw;msgs.push({t:3,s:'📍 '+NAME[k]});};
const sm=sim;sim=function(dt){
 let D=null,K=null,best=480;if(on()&&!W.rev)for(const k of keys()){const d=Math.abs(P.s-ALL[k]());if(d<best){best=d;K=k;}}if(K)D=district(K,roadAt);
 if(D&&D.portal&&linkOn()&&game.on){const d=Math.hypot(P.st.x-D.portal.p[0],P.st.z-D.portal.p[1]),[to,route,label]=LINK[K];
  if(d<70&&told!==K){told=K;msgs.push({t:4,s:'🟩 البوابة الخضرا: '+label});}
  if(d<7&&P.lat>50){told=0;Object.assign(save.race,{east:route,rev:false,spot:null,trip:false,track:'mosque',free:true});persist();Promise.resolve(startRace({})).then(()=>setTimeout(()=>place(to),150));return;}}
 if(D&&P.lat>43)W.hi=Math.max(W.hi||8.8,650);
 // وسط المدينة: ما كاش تحدي سباق ولا سيارات تطلب المرور
 if(D&&typeof EV!=='undefined'&&EV){EV.chalT=Math.max(EV.chalT,15);EV.rearT=Math.max(EV.rearT,15);EV.rear=null;if(EV.ch&&EV.ch.mode!=='race'){EV.ch=null;$('#ask').hidden=true;}}
 sm(dt);
 // برا الأوتوروت: ما تخرجش على الطرقات
 if(D&&game.on&&P.lat>50.5){const x=P.st.x,z=P.st.z;let m=null;
  for(const s of D.seg){const[ax,az]=s.a,dx=s.b[0]-ax,dz=s.b[1]-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),yaw=Math.atan2(dx,dz),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz),o=d-(s.w/2+.6);if(!m||o<m.o)m={o,d,px,pz,yaw};}
  if(m&&m.o>0){const s=P.st,k=m.o/m.d,nx=(x-m.px)/m.d,nz=(z-m.pz)/m.d,vn=s.vx*nx+s.vz*nz;s.x-=nx*m.o;s.z-=nz*m.o;
   // تنزلق مع الحاشية بلا ما تحبس
   if(vn>0){s.vx-=nx*vn*1.1;s.vz-=nz*vn*1.1;}
   let a=m.yaw-s.psi;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>Math.PI/2)a-=Math.sign(a)*Math.PI;s.psi+=a*Math.min(1,dt*4);}}};
addEventListener('DOMContentLoaded',()=>{
 const ex=EAST.extra;EAST.extra=(J,c)=>{ex(J,c);draw(J,c);};
 const cl=VISIT.clear;VISIT.clear=(s,lat)=>cl(s,lat)||(on()&&lat>20&&keys().some(k=>Math.abs(s-ALL[k]())<440));});
window.CITY={near,ctx,spots,free,district,locate,keep,AT:ALL};
})();
