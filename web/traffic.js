'use strict';
// ===== ذكاء حركة المرور =====
let traffic=[];
const LANES=[2.9,6.8];
const ln=()=>(W&&W.lanes)||LANES;
const nearLane=x=>ln().reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
const nextLane=x=>{const L=ln(),i=L.indexOf(nearLane(x)),j=i===0?1:i===L.length-1?i-1:i+(Math.random()<.5?1:-1);return L[j];};
function spawnCar(t,s){const ids=CARS.map(c=>c.id);t.id=ids[(Math.random()*ids.length)|0];t.dir=Math.random()<.62?1:-1;t.lane=ln()[(Math.random()*ln().length)|0]*t.dir;t.lat=t.lane;t.s=s;
 t.base=(t.dir>0?16+Math.random()*14:20+Math.random()*14)*save.set.npc;t.v=t.base;t.mood=null;t.moodT=0;t.indL=t.indR=false;t.passed=false;t.brake=false;t.cd=0;t.msg='';
 t.paint=[[.9,.9,.92],[.1,.1,.12],[.55,.57,.6],[.6,.06,.08],[.06,.2,.5],[.85,.82,.72],[.12,.35,.22]][(Math.random()*7)|0];}
function initTraffic(n,from){traffic=[];for(let i=0;i<n;i++){const t={};spawnCar(t,from+30+i*(380/n)+Math.random()*14);traffic.push(t);}}
function flashTraffic(p){ // اللاعب أومض بالضوء العالي
 let best=null,bd=60;for(const t of traffic){const d=t.s-p.s;if(t.dir>0&&d>3&&d<bd&&Math.abs(t.lat-p.lat)<2.2){best=t;bd=d;}}
 if(!best||best.cd>0)return;const r=Math.random();best.cd=3.5;best.moodT=3.2;
 if(r<.52){best.mood='yield';best.lane=nextLane(best.lane);if(best.lane>best.lat)best.indR=true;else best.indL=true;best.msg='تفضّل بالمرور 👋';}
 else if(r<.76){best.mood='ignore';best.msg='…';}
 else{best.mood='taunt';best.indL=true;best.msg=['لن أفسح لك! 😤','انتظر قليلًا!','أتريد تجاوزي؟ 😏'][(Math.random()*3)|0];}}
function updateTraffic(dt,p){
 for(const t of traffic){t.cd-=dt;t.moodT-=dt;t.brake=false;let want=t.base;
  if(t.moodT<=0&&t.mood){t.mood=null;t.indL=t.indR=false;t.msg='';}
  if(t.mood==='taunt'){const d=t.s-p.s;if(d>6&&d<40){t.lane=nearLane(p.lat);if(t.moodT<1.8&&d>12){want=t.base*.6;t.brake=true;}else want=Math.max(t.base,p.v*.9);}}
  if(t.mood==='yield')want=t.base*.88;
  for(const o of traffic){if(o===t||o.dir!==t.dir)continue;const d=(o.s-t.s)*t.dir;if(d>0&&d<14&&Math.abs(o.lat-t.lat)<2.2){want=Math.min(want,o.v*(d<8?.85:1));t.brake=d<9;}}
  if(t.dir>0){const d=p.s-t.s;if(d<0&&d>-12&&Math.abs(p.lat-t.lat)<2){want=Math.min(want,Math.max(0,p.v));t.brake=true;}}
  if(!t.mood&&Math.random()<dt*.045){const nl=nextLane(Math.abs(t.lane))*t.dir;const clear=!traffic.some(o=>o!==t&&Math.abs(o.s-t.s)<16&&Math.abs(o.lat-nl)<2)&&!(Math.abs(p.s-t.s)<18&&Math.abs(p.lat-nl)<2.5);
   if(clear){t.lane=nl;t.mood='change';t.moodT=2.4;if(nl>t.lat)t[t.dir>0?'indR':'indL']=true;else t[t.dir>0?'indL':'indR']=true;}}
  const vc=CARS.find(c=>c.id===t.id);if(vc)want=Math.min(want,vc.vmax/3.6*.95);t.v+=Math.max(-9*dt,Math.min(3*dt,want-t.v));t.s+=t.v*t.dir*dt;
  const dl=t.lane-t.lat;t.lat+=Math.max(-2.4*dt,Math.min(2.4*dt,dl));t.turn=Math.atan2(Math.max(-2.4,Math.min(2.4,dl)),Math.max(t.v,6))*.7;
  t.spin=((t.spin||0)+t.v*dt/.32)%6.283;
  if(t.s<p.s-60||t.s>p.s+440||t.s<2||t.s>W.len-2){let s=p.s+170+Math.random()*250;if(s>W.len-4)s=p.s>300?p.s-55:W.len-10;spawnCar(t,s);
   if(Math.abs(t.s-p.s)<90)t.s=p.s+90>W.len?-999:p.s+90;}
 }}
