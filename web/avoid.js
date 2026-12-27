'use strict';
// ===== المتسابق وطالب الطريق والشرطة: يتجاوزون أو ينتظرون ولا يخترقون السيارات =====
{const lanes=()=>(W&&W.lanes)||[2.9,6.8];
 // أقرب مسافة لسيارة أمامنا في مسار معيّن (وأي سيارة بجانبنا تمنع الدخول إليه)
 const free=(o,lane,look)=>{let best=1e9,v=0;
  const see=(s,lat,spd)=>{const d=s-o.s;if(d>-6&&d<look&&Math.abs(lat-lane)<2.3&&d<best){best=d;v=spd;}};
  for(const t of traffic)if(t.dir>0){see(t.s,t.lat,t.v);if(Math.abs(t.lane-t.lat)>.5)see(t.s,t.lane,t.v);}
  if(EV.bus)see(EV.stopS+9,8.7,0);
  see(P.s,P.lat,Math.max(0,P.v));
  return{d:best,v};};
 function steer(o,prev,dt){
  const L=lanes(),near=l=>L.reduce((a,b)=>Math.abs(b-l)<Math.abs(a-l)?b:a);
  const want=near(o.lat),spd=o.v,s1=o.s;o.s=prev.s;o.lat=prev.lat;
  const look=Math.max(18,spd*1.6),cur=near(o.lane!==undefined?o.lane:prev.lat);
  let goal=cur,here=free(o,cur,look);
  const pref=free(o,want,look);
  if(pref.d>=look)goal=want;
  else if(here.d<look){let best=here.d;for(const l of L){if(Math.abs(L.indexOf(l)-L.indexOf(cur))!==1)continue;const f=free(o,l,look);if(f.d>best+4&&f.d>7){best=f.d;goal=l;}}}
  o.lane=goal;
  // لا يغيّر المسار إذا كانت سيارة ملاصقة
  const side=free(o,goal,7);const to=Math.abs(goal-prev.lat)>.3&&side.d<7?prev.lat:goal;
  o.lat=prev.lat+Math.max(-4.5*dt,Math.min(4.5*dt,to-prev.lat));
  let s=s1;const front=(()=>{let d=1e9,v=0;const see=(x,lat,sp)=>{const k=x-prev.s;if(k>0&&k<d&&Math.abs(lat-o.lat)<1.95){d=k;v=sp;}};
   for(const t of traffic)if(t.dir>0)see(t.s,t.lat,t.v);if(EV.bus)see(EV.stopS+9,8.7,0);see(P.s,P.lat,Math.max(0,P.v));return{d,v,s:prev.s+d};})();
  if(front.d<1e9){const gap=front.s-s;if(gap<12){o.v=Math.min(o.v,front.v+Math.max(0,gap-6));}
   if(s>front.s-5.2){s=Math.max(prev.s-4*dt,front.s-5.2);o.v=Math.min(o.v,front.v);}}
  o.s=s;}
 const ev=evSim;evSim=function(dt){
  const list=[EV.rear,EV.ch,EV.chase].filter(Boolean),prev=list.map(o=>({s:o.s,lat:o.lat}));
  ev(dt);
  list.forEach((o,i)=>{if(o===EV.rear||o===EV.ch||o===EV.chase)steer(o,prev[i],dt);});
  // الزحمة خلفهم لا تدخل فيهم
  for(const o of[EV.rear,EV.ch,EV.chase])if(o)for(const t of traffic)if(t.dir>0){const d=o.s-t.s;if(d>0&&d<6&&Math.abs(t.lat-o.lat)<1.95){t.s=o.s-6;t.v=Math.min(t.v,o.v);}}
 };}
