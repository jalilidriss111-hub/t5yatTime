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
// نصف عرض ونصف طول كل سيارة من موديلها (بلا مرايا): الصدمة تتحسب غير إذا مسيتها بالصح
const DIM={};
const dims=id=>DIM[id]||(DIM[id]=(m=>({w:Math.min(.92,m.hw-.17),l:(m.z1-m.z0)/2}))(prepCar(id,true)));
// فراغ للتخياط: ما تتولدش سيارة لاصقة في وحدة أخرى بنفس الاتجاه
function spread(t,step){for(let k=0;k<6&&traffic.some(o=>o!==t&&o.dir===t.dir&&Math.abs(o.s-t.s)<(Math.abs(o.lat-t.lat)<2?26:13));k++)t.s+=step;}
let vipT=20;
function initTraffic(n,from){traffic=[];vipT=18+Math.random()*15;for(let i=0;i<n;i++){const t={};spawnCar(t,from+30+i*(380/n)+Math.random()*14);spread(t,14);traffic.push(t);}}
// دوبلو مزروب: يحكم الخط الثالث بغماز يسار ويضرب بلفار
function vipDoblo(dt,p){if((vipT-=dt)>0||p.v<6||traffic.some(t=>t.vip))return;
 const L=ln(),lane=L[Math.max(0,L.length-3)],s=p.s-48;
 const t=traffic.filter(o=>o.s-p.s>220||o.s<p.s-40).pop();if(!t||s<5){vipT=5;return;}
 spawnCar(t,s);Object.assign(t,{id:'doblo',dir:1,lane,lat:lane,vip:1,age:0,base:30,v:p.v+9,paint:[.93,.93,.94],indL:true,msg:'افتح الطريق لطيارة تعدي ✈️',moodT:99,mood:'vip'});
 vipT=35+Math.random()*30;msgs.push({t:3,s:'💡 دوبلو: افتح الطريق لطيارة تعدي!'});}
function flashTraffic(p){ // اللاعب أومض بالضوء العالي
 let best=null,bd=60;for(const t of traffic){const d=t.s-p.s;if(t.dir>0&&d>3&&d<bd&&Math.abs(t.lat-p.lat)<2.2){best=t;bd=d;}}
 if(!best||best.cd>0)return;const r=Math.random();best.cd=3.5;best.moodT=3.2;
 if(r<.52){best.mood='yield';best.lane=nextLane(best.lane);if(best.lane>best.lat)best.indR=true;else best.indL=true;best.msg='تفضّل بالمرور 👋';}
 else if(r<.76){best.mood='ignore';best.msg='…';}
 else{best.mood='taunt';best.indL=true;best.msg=['لن أفسح لك! 😤','انتظر قليلًا!','أتريد تجاوزي؟ 😏'][(Math.random()*3)|0];}}
function updateTraffic(dt,p){
 vipDoblo(dt,p);const pd=dims(save.car);
 for(const t of traffic){t.cd-=dt;t.moodT-=dt;t.brake=false;let want=t.base;
  if(t.vip){t.age+=dt;t.moodT=2;t.flash=(t.age*9|0)%2===0&&t.s<p.s+3;if(t.s>p.s+150){t.vip=0;t.mood=null;t.msg='';t.indL=false;t.flash=false;}
   if(t.age>9&&p.s-t.s>0&&p.s-t.s<14&&Math.abs(p.lat-t.lat)<2){const L=ln(),i=L.indexOf(t.lane);t.lane=L[i+1]||L[i-1];t.age=0;}if(t.s>p.s+3){t.msg='';}want=Math.max(30,p.v+9);
   // اللي قدامه في نفس الخط يفتحولو
   for(const o of traffic)if(o!==t&&o.dir>0&&o.s-t.s>0&&o.s-t.s<40&&Math.abs(o.lat-t.lane)<2&&!o.mood){o.lane=nextLane(o.lane);o.mood='change';o.moodT=2.4;o[o.lane>o.lat?'indR':'indL']=true;}}
  if(t.moodT<=0&&t.mood){t.mood=null;t.indL=t.indR=false;t.msg='';}
  if(t.mood==='taunt'){const d=t.s-p.s;if(d>6&&d<40){t.lane=nearLane(p.lat);if(t.moodT<1.8&&d>12){want=t.base*.6;t.brake=true;}else want=Math.max(t.base,p.v*.9);}}
  if(t.mood==='yield')want=t.base*.88;
  // أقرب عائق قدامه (سيارة أو أنت): يلحق سرعته بلا ما ينقص عليها، حتى ما توقفش الزحمة وحدها
  const td=dims(t.id);let near=1e9,nv=0,nl_=0;
  for(const o of traffic){if(o===t||o.dir!==t.dir)continue;const d=(o.s-t.s)*t.dir;if(d>0&&d<near&&Math.abs(o.lat-t.lat)<2.2){near=d;nv=o.v;nl_=dims(o.id).l;}}
  if(t.dir>0){const d=p.s-t.s;if(d>0&&d<near&&Math.abs(p.lat-t.lat)<2){near=d;nv=Math.max(0,p.v);nl_=pd.l;}}
  if(near<24){const gap=near-nl_-td.l;if(gap<14){want=Math.min(want,Math.max(0,nv+(gap-3)*.7));t.brake=gap<5&&t.v>nv;}
   // محبوس: يبدل الخط ويتجاوز
   if(!t.mood&&nv<t.base*.8&&Math.random()<dt*2)for(const l of ln()){const x=l*t.dir;if(Math.abs(Math.abs(nearLane(Math.abs(t.lane)))-l)<1||Math.abs(x-t.lat)>4.6)continue;
     if(traffic.some(o=>o!==t&&Math.abs(o.s-t.s)<12&&Math.abs(o.lat-x)<2)||t.dir>0&&Math.abs(p.s-t.s)<14&&Math.abs(p.lat-x)<2.2)continue;
     t.lane=x;t.mood='change';t.moodT=2.4;t[(x>t.lat)===(t.dir>0)?'indR':'indL']=true;break;}}
  // سيارتين حذا بعضاهم: وحدة ترخف شوية باش يتفتح فراغ
  if(!t.vip)for(const o of traffic){if(o===t||o.dir!==t.dir)continue;const d=(o.s-t.s)*t.dir,dl=Math.abs(o.lat-t.lat);if(d>=0&&d<11&&dl>=2&&dl<4.6){want=Math.min(want,Math.max(o.v*.9,t.base*.75));break;}}
  if(!t.mood&&Math.random()<dt*.045){const nl=nextLane(Math.abs(t.lane))*t.dir;const clear=!t.vip&&!traffic.some(o=>o!==t&&Math.abs(o.s-t.s)<16&&Math.abs(o.lat-nl)<2)&&!(Math.abs(p.s-t.s)<18&&Math.abs(p.lat-nl)<2.5);
   if(clear){t.lane=nl;t.mood='change';t.moodT=2.4;if(nl>t.lat)t[t.dir>0?'indR':'indL']=true;else t[t.dir>0?'indL':'indR']=true;}}
  const vc=CARS.find(c=>c.id===t.id);if(vc&&!t.vip)want=Math.min(want,vc.vmax/3.6*.95);t.v+=Math.max(-9*dt,Math.min(3*dt,want-t.v));t.s+=t.v*t.dir*dt;
  // ما يميلش على سيارة حذاه
  const dl=t.lane-t.lat,nx=t.lat+Math.max(-2.4*dt,Math.min(2.4*dt,dl)),
   into=(o,od,os,ol)=>Math.abs(os-t.s)<td.l+od.l+1&&Math.abs(ol-nx)<td.w+od.w+.35&&Math.abs(ol-nx)<Math.abs(ol-t.lat);
  if(!into(p,pd,p.s,p.lat)&&!traffic.some(o=>o!==t&&into(o,dims(o.id),o.s,o.lat)))t.lat=nx;else if(Math.abs(dl)>.4)t.lane=nearLane(Math.abs(t.lat))*t.dir;t.turn=Math.atan2(Math.max(-2.4,Math.min(2.4,dl)),Math.max(t.v,6))*.7;
  t.spin=((t.spin||0)+t.v*dt/.32)%6.283;
  if(t.s<p.s-60||t.s>p.s+440||t.s<2||t.s>W.len-2){let s=p.s+170+Math.random()*250;if(s>W.len-4)s=p.s>300?p.s-55:W.len-10;spawnCar(t,s);
   if(Math.abs(t.s-p.s)<90)t.s=p.s+90>W.len?-999:p.s+90;else if(t.s>p.s)spread(t,15);t.vip=0;t.flash=false;}
 }
 for(const dir of[1,-1]){const L=traffic.filter(t=>t.dir===dir).sort((a,b)=>(b.s-a.s)*dir);
  for(let i=1;i<L.length;i++){const b=L[i],bd=dims(b.id);for(let j=0;j<i;j++){const a=L[j],ad=dims(a.id),gap=ad.l+bd.l+.8;
    if(Math.abs(a.lat-b.lat)<ad.w+bd.w+.15&&(a.s-b.s)*dir<gap){b.s=a.s-gap*dir;b.v=Math.min(b.v,a.v);b.brake=true;}}}}
 for(const t of traffic){if(t.dir<0)continue;const td=dims(t.id),gap=pd.l+td.l+.5,d=p.s-t.s;
  // من اللور فقط: إذا كان وراك ما يفوتش فيك
  if(d>gap*.6&&d<gap&&Math.abs(t.lat-p.lat)<pd.w+td.w){t.s=p.s-gap;t.v=Math.min(t.v,Math.max(0,p.v));t.brake=true;}}}
