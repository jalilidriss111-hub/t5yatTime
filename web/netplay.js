'use strict';
// ===== اللعب الجماعي: حركة سلسة، أضواء، تصادم، وانتظار تحميل الجميع =====
(()=>{const api=window.T5YAT_MP_API;if(!api)return;
const map=new Map();let list=[],last=performance.now(),flashN=0,wasHigh=false,waitUntil=0,need=0;
const note=document.createElement('div');note.id='t5mp-note';note.hidden=true;document.body.appendChild(note);
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ما نرسله: الموقع + السرعة + الأضواء
const snap0=api.snapshot;
api.snapshot=()=>{const s=snap0();if(!s)return s;const st=P.st,haz=game.ind===2;
 return{...s,t:performance.now(),vx:st.vx,vz:st.vz,lights:!!(game.lights||inp.high),high:!!inp.high,flashN,brake:!!(inp.brake||inp.hand),indL:game.ind===-1||haz,indR:game.ind===1||haz};};
// ما نستقبله يصل 15 مرة في الثانية: نتوقع المكان بينها ونصحح بنعومة
function ingest(raw){const now=performance.now(),seen=new Set();
 for(const r of raw||[]){const id=r.id||r.name;seen.add(id);let e=map.get(id);
  if(!e){e={id,cx:r.x,cy:r.y,cz:r.z,cpsi:r.psi,spin:0,flash:0,n:r.flashN,raw:r,at:now};map.set(id,e);}
  else if(r.t!==e.raw.t){e.raw=r;e.at=now;if(r.flashN!==e.n){e.n=r.flashN;e.flash=now+600;}}
  e.name=r.name;}
 for(const id of map.keys())if(!seen.has(id))map.delete(id);}
function step(){const now=performance.now(),dt=Math.min(.1,(now-last)/1000);if(dt<.004)return;last=now;
 const k=1-Math.exp(-dt*10);
 list=[...map.values()].map(e=>{const r=e.raw,age=Math.min(.35,(now-e.at)/1000+.06),vx=r.vx||0,vz=r.vz||0,px=r.x+vx*age,pz=r.z+vz*age;
  e.cx+=vx*dt;e.cz+=vz*dt;if(Math.hypot(px-e.cx,pz-e.cz)>15){e.cx=px;e.cz=pz;}else{e.cx+=(px-e.cx)*k;e.cz+=(pz-e.cz)*k;}
  e.cy+=(r.y-e.cy)*k;e.cpsi+=wrapA(r.psi-e.cpsi)*k;e.spin=(e.spin+(r.speed||0)*dt/.32)%6.283;
  return{...r,id:e.id,name:e.name,x:e.cx,y:e.cy,z:e.cz,psi:e.cpsi,spin:e.spin,high:r.high||now<e.flash,lights:r.lights||now<e.flash};});}
Object.defineProperty(api,'remotes',{get(){step();return list;},set(v){ingest(v);if(!v||!v.length)list=[];}});
// زحمة المضيف عند الضيف: تتحرك بين الرسائل ولا تقفز
const apply0=api.applyTrafficSnapshot;
api.applyTrafficSnapshot=l=>{const old=traffic;apply0(l);traffic.forEach((t,i)=>{const o=old[i];if(o&&o.id===t.id&&o.dir===t.dir&&Math.abs(o.s-t.s)<8){t.s=o.s+(t.s-o.s)*.3;t.spin=o.spin;}});};
// بداية مشتركة: لا أحد يتحرك حتى يدخل الكل
const start0=api.startRace;
api.startRace=o=>{map.clear();list=[];need=Math.max(0,(o&&o.count||1)-1);waitUntil=performance.now()+60000;start0(o);};
// تصادم: كل لاعب يبعد سيارته هو
function collide(){if(P.time<2)return;const s=P.st,fx=Math.sin(s.psi),fz=Math.cos(s.psi);
 for(const r of api.remotes){const dx=r.x-s.x,dz=r.z-s.z;if(Math.abs(r.y-P.y)>2)continue;const a=dx*fx+dz*fz,c=dx*fz-dz*fx;
  if(Math.abs(a)>=4.1||Math.abs(c)>=1.85)continue;
  const long=4.1-Math.abs(a)<1.85-Math.abs(c),pen=long?4.1-Math.abs(a):1.85-Math.abs(c),
   sg=long?-Math.sign(a||1):-Math.sign(c||1),nx=(long?fx:fz)*sg,nz=(long?fz:-fx)*sg;
  s.x+=nx*pen*.55;s.z+=nz*pen*.55;
  const rel=-((s.vx-(r.vx||0))*nx+(s.vz-(r.vz||0))*nz);
  if(rel>0){s.vx+=nx*rel*.65;s.vz+=nz*rel*.65;if(rel>2&&P.crash<=0){hit(Math.max(3,rel*.7));P.crash=.6;}}}}
const sim0=sim;
sim=function(dt){const mp=!!api.snapshot();
 if(mp&&need&&performance.now()<waitUntil){if(api.remotes.length<need){P.skid=0;return;}need=0;}
 sim0(dt);
 if(!game.on)return;if(api.isClient)for(const t of traffic){t.s+=t.v*t.dir*dt;t.spin=((t.spin||0)+t.v*dt/.32)%6.283;}
 collide();};
// أضواء اللاعبين الآخرين + رسالة على الشاشة
let shown='';
function ui(){requestAnimationFrame(ui);if(typeof game==='undefined')return;
 const live=game.on&&!game.paused&&screen==='race';if(live&&inp.high&&!wasHigh)flashN++;wasHigh=!!inp.high;
 let text='';
 if(live&&P){const s=P.st,fx=Math.sin(s.psi),fz=Math.cos(s.psi);
  if(need&&performance.now()<waitUntil&&api.remotes.length<need)text='⏳ في انتظار تحميل اللاعبين…';
  else text=api.remotes.map(r=>{const dx=r.x-s.x,dz=r.z-s.z,d=Math.hypot(dx,dz),back=dx*fx+dz*fz<0;
   if(back&&r.high&&d<90)return'💡 '+r.name+' يضربلك بالفار';
   return d>25?(back?'⬇ ':'⬆ ')+r.name+' '+(d<1000?Math.round(d/10)*10+' م':(d/1000).toFixed(1)+' كم'):'';}).filter(Boolean).join('  •  ');}
 if(text!==shown){shown=text;note.textContent=text;note.hidden=!text;note.classList.toggle('flash',text.includes('💡'));}}
requestAnimationFrame(ui);
})();
