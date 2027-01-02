'use strict';
// ===== الشرق: طرقات حقيقية 1:1 (من OSM) حول المعالم، وتتساق =====
(()=>{
const LAT0=250;
const AT={setif:()=>EAST.S0+EDATA.at.setif,bridge:()=>EAST.S0+EDATA.at.constantine,mosque:()=>EAST.S0+EDATA.at.constantine+950,annaba:()=>EAST.S0+EDATA.at.annaba+250};
const NAME={setif:'عين الفوارة',bridge:'جسر سيدي مسيد',mosque:'مسجد الأمير عبد القادر',annaba:'كنيسة القديس أوغستين'};
const on=()=>window.CITYD&&W&&W.journey&&+W.east===1;
const near=(s,d)=>on()&&d>0&&Object.values(AT).some(f=>Math.abs(s-f())<500);
// إطار صلب: u على طول الطريق، v على اليمين
function frame(F,A){const o=F(A,0),f=F(A+10,0),q=F(A,10),L=Math.hypot(f.x-o.x,f.z-o.z);return{o,tx:(f.x-o.x)/L,tz:(f.z-o.z)/L,rx:(q.x-o.x)/10,rz:(q.z-o.z)/10};}
const xz=(M,u,v)=>[M.o.x+M.tx*u+M.rx*v,M.o.z+M.tz*u+M.rz*v];
// الحي المبني مرة وحدة: قطع الطريق بإحداثيات العالم + وصلة المدخل
let cache={},cw=null;
function district(k,F){if(cw!==W){cache={};cw=W;}if(cache[k])return cache[k];
 const A=AT[k](),M=frame(F,A),hw=[];for(let s=A-700;s<=A+700;s+=8){const r=F(s,0);hw.push([r.x,r.z]);}
 const far=p=>hw.every(q=>(q[0]-p[0])**2+(q[1]-p[1])**2>56*56);
 const seg=[];for(const[u,v,u2,v2,w,t]of CITYD[k]){const a=xz(M,u,v),b=xz(M,u2,v2);if(far(a)&&far(b))seg.push({a,b,w,t,u:(u+u2)/2,k:[u+','+v,u2+','+v2],uv:[[u,v],[u2,v2]]});}
 // المدخل يتوصل بأقرب نقطة من أكبر شبكة متصلة
 const G=new Map(),add=(x,y)=>{(G.get(x)||G.set(x,[]).get(x)).push(y);};for(const s of seg){add(s.k[0],s.k[1]);add(s.k[1],s.k[0]);}
 const seen=new Set();let big=[];for(const n of G.keys()){if(seen.has(n))continue;const c=[n];seen.add(n);for(let i=0;i<c.length;i++)for(const m of G.get(c[i]))if(!seen.has(m)){seen.add(m);c.push(m);}if(c.length>big.length)big=c;}
 let best=null;for(const n of big){const[u,v]=n.split(',').map(Number),d=Math.hypot(u,v-48);if(!best||d<best.d)best={u,v,d};}
 if(best){const a=xz(M,0,46),b=xz(M,best.u,best.v);seg.push({a,b,w:9,t:3,u:best.u/2});}
 return cache[k]={A,M,seg};}
const COL=[[.17,.18,.2],[.18,.19,.21],[.2,.21,.23],[.21,.22,.24],[.23,.24,.25],[.28,.27,.26],[.3,.29,.28]];
function draw(J,c){if(!on())return;const{s0,s1,b,h,F}=c;
 for(const k in AT){const A=AT[k]();if(A<s0-520||A>=s1+520)continue;const D=district(k,F);
  for(const s of D.seg){const q=A+s.u;if(q<s0||q>=s1)continue;const[x,z]=s.a,[x2,z2]=s.b,L=Math.hypot(x2-x,z2-z)||1,nx=-(z2-z)/L*s.w/2,nz=(x2-x)/L*s.w/2,ex=(x2-x)/L*s.w*.3,ez=(z2-z)/L*s.w*.3,y=.09-s.t*.006;
   b.quad([x-ex+nx,y,z-ez+nz],[x2+ex+nx,y,z2+ez+nz],[x2+ex-nx,y,z2+ez-nz],[x-ex-nx,y,z-ez-nz],COL[s.t],1);
   if(s.t<=2&&L>4)b.quad([x+nx*.04,y+.01,z+nz*.04],[x2+nx*.04,y+.01,z2+nz*.04],[x2-nx*.04,y+.01,z2-nz*.04],[x-nx*.04,y+.01,z-nz*.04],[.93,.93,.9],9);}
  // جسر سيدي مسيد: العمودين والكوابل على الطريق الحقيقي
  if(k==='bridge'&&A>=s0&&A<s1){const M=D.M,P=(u,v,y)=>{const p=xz(M,u,v);return[p[0],y,p[1]];},a=LAT0-55,z=LAT0+55,stone=[.78,.68,.5],cab=[.2,.22,.26],yy=l=>3+19*((l-LAT0)/55)**2;
   const yaw=Math.atan2(M.tx,M.tz);for(const l of[a,z])for(const u of[-7,7]){const p=xz(M,u,l);h.box(p[0],0,p[1],1.4,24,1.4,stone,0,-yaw);}
   for(const u of[-6,6])for(let l=a;l<z-1;l+=110/14){const e=l+110/14;h.quad(P(u,l,yy(l)),P(u,e,yy(e)),P(u,e,yy(e)+.5),P(u,l,yy(l)+.5),cab,0);h.quad(P(u,l,0),P(u,l+.2,0),P(u,l+.2,yy(l)),P(u,l,yy(l)),cab,0);}}}}
// إطار المعالم القديمة: نقطة (s0,lat0) تجي فوق الإحداثيات الحقيقية
function ctx(c,key,at0,lat0){if(!window.CITYD)return c;const A=AT[key](),M=frame(c.F,A);
 const F=(s,lat)=>{const p=xz(M,s-at0,lat-lat0+LAT0);return{x:p[0],y:0,z:p[1],yaw:Math.atan2(M.tx,M.tz),i:0};};
 return Object.assign({},c,{F,at:(s,lat,y)=>{const r=F(s,lat);return[r.x,y,r.z];},box:(bb,s,lat,y,hl,hh,hs,col,m)=>{const r=F(s,lat);bb.box(r.x,y,r.z,hl,hh,hs,col,m||0,-r.yaw);},
  tree:(u,v,sz)=>{const r=F(u,v);c.tree(A,lat0,sz,r);}});}
// الدخلات تاع الشرق
const spots=()=>Object.keys(AT).map(k=>({s:AT[k](),w:50,t:NAME[k],city:1}));
const sm=sim;sim=function(dt){
 let D=null;if(on()&&!W.rev)for(const k in AT)if(Math.abs(P.s-AT[k]())<480){D=district(k,roadAt);break;}
 if(D&&P.lat>43)W.hi=Math.max(W.hi||8.8,650);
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
 const cl=VISIT.clear;VISIT.clear=(s,lat)=>cl(s,lat)||(on()&&lat>20&&Object.values(AT).some(f=>Math.abs(s-f())<440));});
window.CITY={near,ctx,spots,AT};
})();
