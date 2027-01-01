'use strict';
// ===== أحياء حقيقية حول المعالم (من OSM بمقياس 1:1): مسجد الأمير عبد القادر بقسنطينة =====
(()=>{
const AT=()=>EAST.S0+EDATA.at.constantine+420;   // نفس موضع الدخلة
const on=()=>window.PLD&&W&&W.journey&&+W.east===1;
const near=(s,d)=>on()&&d>0&&Math.abs(s-AT())<420;
function draw(J,c){if(!on())return;const{s0,s1,b,h,F}=c,A=AT();if(A<s0-230||A>=s1+230)return;
 // إطار صلب حتى لا يتشوه الحي مع المنعرج
 const o=F(A,0),f=F(A+10,0),L=Math.hypot(f.x-o.x,f.z-o.z),tx=(f.x-o.x)/L,tz=(f.z-o.z)/L,q=F(A,10),rx=(q.x-o.x)/10,rz=(q.z-o.z)/10;
 const P=(u,v,y)=>[o.x+tx*u+rx*v,y,o.z+tz*u+rz*v],mine=u=>A+u>=s0&&A+u<s1,cu=p=>p.reduce((a,v)=>a+v[0],0)/p.length;
 const walls=(p,y0,y1,col,m)=>p.forEach((a,i)=>{const e=p[(i+1)%p.length];h.quad(P(a[0],a[1],y0),P(e[0],e[1],y0),P(e[0],e[1],y1),P(a[0],a[1],y1),col,m);});
 const roof=(p,t,y,col)=>t.forEach(([i,j,k])=>h.tri(P(p[i][0],p[i][1],y),P(p[j][0],p[j][1],y),P(p[k][0],p[k][1],y),col,0));
 const COL=[[.88,.82,.7],[.93,.9,.84],[.8,.68,.54],[.85,.76,.64],[.9,.86,.76]];
 PLD.b.forEach((x,i)=>{if(!mine(cu(x.p)))return;const col=x.m?[.94,.92,.86]:COL[i%5];walls(x.p,0,x.h,col,18);roof(x.p,x.t,x.h,x.m?[.3,.55,.45]:[.68,.5,.4]);});
 for(const[u,v,u2,v2,w]of PLD.r){if(!mine((u+u2)/2))continue;const l=Math.hypot(u2-u,v2-v)||1,a=-(v2-v)/l*w/2,e=(u2-u)/l*w/2,y=.05+w*.004;
  b.quad(P(u+a,v+e,y),P(u2+a,v2+e,y),P(u2-a,v2-e,y),P(u-a,v-e,y),[.2,.21,.23],1);}
 const M=PLD.m;if(!M||!mine(M.dome[0]))return;
 const W_=[.93,.9,.83],GOLD=[.72,.6,.36],H=22;walls(M.p,0,H,W_,18);roof(M.p,M.t,H,[.85,.82,.75]);
 for(const p of M.in){const n=p.length;for(let i=1;i+1<n;i++)h.tri(P(p[0][0],p[0][1],H+.1),P(p[i][0],p[i][1],H+.1),P(p[i+1][0],p[i+1][1],H+.1),[.55,.5,.42],0);}
 const ringY=(c_,r0,y0,r1,y1,col,n=16)=>{const p=(i,r,y)=>P(c_[0]+Math.cos(i/n*6.2832)*r,c_[1]+Math.sin(i/n*6.2832)*r,y);
  for(let i=0;i<n;i++){const k=.8+.2*Math.cos(i/n*6.2832);h.quad(p(i,r0,y0),p(i+1,r0,y0),p(i+1,r1,y1),p(i,r1,y1),col.map(v=>v*k),0);}};
 // القبة (64 م) والصومعتين (107 م)
 ringY(M.dome,15,H,15,38,W_);[[15,38,14,46],[14,46,11,53],[11,53,6,58],[6,58,0,60]].forEach(([a,y,e,z])=>ringY(M.dome,a,y,e,z,W_));ringY(M.dome,.7,60,0,64,GOLD,6);
 for(const m of M.min){ringY(m,5,0,5,70,W_,4);ringY(m,6,70,6,73,GOLD,4);ringY(m,3.6,73,3.6,92,W_,8);ringY(m,4.4,92,4.4,94,GOLD,8);ringY(m,2.4,94,2.4,99,W_,8);ringY(m,2.4,99,0,103,[.3,.55,.45],8);ringY(m,.4,103,0,107,GOLD,6);}}
addEventListener('DOMContentLoaded',()=>{
 const ex=EAST.extra;EAST.extra=(J,c)=>{ex(J,c);draw(J,c);};
 const cl=VISIT.clear;VISIT.clear=(s,lat)=>cl(s,lat)||(on()&&lat>20&&Math.abs(s-AT())<240);});
window.PLACES={near};
})();
