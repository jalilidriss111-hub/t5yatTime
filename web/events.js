'use strict';
// ===== الطرقات الجديدة، الشرطة، الحافلة، التحديات، الوضع الحر =====
{const b64=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);};
 const make=(info,path,hf,kf,nb,seed)=>{const cell=16,nx=111,nz=141,h=new Int16Array(nx*nz),k=new Uint8Array(nx*nz),b=[];let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=i*cell,z=j*cell;k[j*nx+i]=kf(x,z);h[j*nx+i]=Math.round(hf(x,z,k[j*nx+i])*10);}
  TRACKDATA[info.id]={nx,nz,cell,path,h:b64(h),k:b64(k),b,hf};
  const P=makePath(info.id);
  for(let n=0;n<nb;n++){const i=20+((rnd()*(P.length-40))|0),a=P[i],c=P[i+1],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,tx=(c[0]-a[0])/l,tz=(c[1]-a[1])/l,o=(info.park?-1:rnd()<.5?-1:1)*(24+rnd()*40);
   const x=a[0]-tz*o,z=a[1]+tx*o;if(kf(x,z)!==2&&P.every(p=>Math.hypot(p[0]-x,p[1]-z)>20))b.push([x,z,5+rnd()*4,4+rnd()*3,Math.atan2(tz,tx),6+rnd()*6]);}
  TRACKS.push(info);};
 const wave=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));
 make({id:'oran',name:'كورنيش وهران',diff:2,desc:'طريق ساحلي متعرج على حافة البحر',earth:[[.62,.56,.38],[.5,.55,.3],[.68,.6,.42],[.42,.5,.26]]},
  wave(16,t=>[800+Math.sin(t*9)*130+Math.sin(t*4)*60,150+t*1900]),(x,z,k)=>k===2?-2:Math.max(0,(700-x)*.09)+Math.sin(z*.012)*2+2,(x,z)=>x>1010+Math.sin(z*.008)*60?2:(Math.sin(x*.03)+Math.cos(z*.025)>1.3?1:0),110,31);
 make({id:'sahra',name:'طريق الصحراء',diff:1,desc:'طريق طويل وسط الرمال، للسرعة القصوى',earth:[[.82,.66,.4],[.86,.7,.44],[.78,.6,.36],[.9,.74,.48]],bare:1},
  wave(10,t=>[850+Math.sin(t*5)*180,120+t*2000]),(x,z)=>{const d=Math.abs(x-850);return Math.max(0,d-230)*.06*(1+Math.sin(z*.02+x*.01));},()=>0,14,57);
 make({id:'setif',name:'سهول سطيف',diff:2,desc:'منعرجات واسعة بين الحقول الزراعية',earth:[[.72,.62,.24],[.34,.5,.17],[.55,.4,.24],[.46,.58,.2]]},
  wave(18,t=>[850+Math.sin(t*11)*250,130+t*1980]),(x,z)=>6+Math.sin(x*.006)*5+Math.cos(z*.005)*6,(x,z)=>Math.sin(x*.011)*Math.cos(z*.009)>.72?1:0,55,83);
 make({id:'park',name:'الساحة الكبرى',diff:1,desc:'ساحة واسعة للتفحيط أمام الأراضي الزراعية',earth:[[.7,.6,.25],[.36,.52,.18],[.52,.4,.24],[.48,.6,.2]],park:1,bare:1},
  wave(8,t=>[800+Math.sin(t*3.14)*40,150+t*1500]),()=>2,()=>0,22,13);
 make({id:'free',name:'الجولة الحرة',diff:2,desc:'طريق التجوال: لا خط وصول ولا توقيت',free:1},
  wave(22,t=>[850+Math.sin(t*14)*200+Math.sin(t*5)*90,120+t*2050]),(x,z)=>5+Math.sin(x*.008)*4+Math.sin(z*.006)*5,(x,z)=>Math.sin(x*.02)+Math.sin(z*.017)>1.2?1:0,120,101);
}
const PARK=[.3,.72];                       // مجال الساحة على طول طريق البارك
const inPark=s=>W&&W.info.park&&s>W.len*PARK[0]&&s<W.len*PARK[1];
const EX=()=>(W&&W.hi?W.hi-8.8:0); // إزاحة الحافة في الطرق العريضة
// السرعة القصوى والتسارع حسب مواصفات السيارة (الفرملة حرة)
const limitV=(c,prev,v,dt)=>{v=Math.min(v,c.vmax/3.6*.96);return v>prev?Math.min(v,prev+Math.max(.15,accel(c,Math.max(prev,0),c.a0))*dt):v;};
const otherLane=l=>{const n=(W&&W.lanes)||[2.9,6.8];return l>(n[0]+n[1])/2?n[0]:n[1];};
const isFree=()=>!!(W&&(W.info.free||save.race.free));
// ===== موديلات الشرطة والحافلة =====
const npcCache=new Map();
function npcMesh(o){let m=npcCache.get(o);if(m)return m;const P=un64(o.p,Int16Array),C=un64(o.c,Uint8Array),I=un64(o.i,o.w?Uint32Array:Uint16Array),b=new Builder();
 for(let t=0;t<I.length;t+=3){const v=k=>{const i=I[t+k];return[P[i*3]/1000,P[i*3+1]/1000,P[i*3+2]/1000];},i=I[t];b.tri(v(0),v(1),v(2),[C[i*3]/255,C[i*3+1]/255,C[i*3+2]/255],0);}
 m=b.mesh();smoothNormals(m,b);npcCache.set(o,m);return m;}
let EV=null;
function evReset(){const L=W.len,free=isFree();$('#ask').hidden=true;
 EV={cp:L*(.45+Math.random()*.2),cpOn:true,state:'idle',radar:false,esc:0,stop:null,bus:Math.random()<.65,stopS:L*.24,t:0,rearT:14+Math.random()*14,rear:null,chalT:22+Math.random()*15,ch:null,race:null,free};
 if(W.info.park)EV.cp=L*.83;}
function place(s,lat,yaw){const r=roadAt(s,lat);return chain(T(r.x,r.y,r.z),Ry(r.yaw+(yaw||0)));}
function evObjects(){const o=[],c=EV.cp;
 o.push([NPC.stop,EV.stopS,14.6+EX(),Math.PI,2.1]);if(EV.bus)o.push([NPC.bus,EV.stopS+9,8.7+EX(),0]);
 if(EV.cpOn){o.push([NPC.gend,c-4,12.2+EX(),0],[NPC.rapid,c+9,11.8+EX(),0],[NPC.rapid,c+3,-11.8-EX(),Math.PI]);
  for(let i=0;i<6;i++){o.push([NPC.cone,c-14+i*4,EX()?EX()+5.3:1.75,0]);if(i<4)o.push([NPC.cone,c-10+i*5,9.3+EX(),0]);}
  const f=OFFICER.f[(time*3|0)%OFFICER.f.length];
  o.push([EV.state==='called'?OFFICER.stop:f,c,EX()?EX()+4.9:.95,Math.PI],[f,c+2,10.6+EX(),Math.PI/2+.6]);
  if(EV.walk){const w=EV.walk;o.push([w.k<1?OFFICER.walk[(time*9|0)%OFFICER.walk.length]:OFFICER.f[0],w.s,w.lat,Math.PI/2]);}
  else o.push([f,c+31,10,Math.PI/2]);}
 return o;}
function evDraw(u,depth,dist){const P_=u===depth3.u?depth3:main3,U=P_.u;if(!depth)gl.uniform3fv(U.paint,[-1,0,0]);
 for(const[m,s,lat,yaw,k]of evObjects()){// الأشخاص والأقماع لا تُرى من بعيد، والمرايا ترسم القريب فقط
  const far=Math.min(dist||300,depth?50:m.p.length<80000||m===OFFICER.stop?90:170);if(Math.abs(s-P.s)>far||s-P.s<-60)continue;drawMesh(U,npcMesh(m),k?chain(place(s,lat,yaw),Sc(k,k,k)):place(s,lat,yaw));}
 const q=EV.chase;if(q&&Math.abs(q.s-P.s)<260)drawMesh(U,npcMesh(NPC.rapid),place(q.s,q.lat,q.turn||0));
 for(const c of[EV.rear,EV.ch]){if(!c||Math.abs(c.s-P.s)>250)continue;const r=roadAt(c.s,c.lat);drawCar(P_,c.id,[r.x,r.y,r.z],r.yaw,{spin:c.spin,lights:c.flash,indL:c.indL,indR:c.indR,blink:game.blink},{paint:c.paint},farCar(c,depth),depth);}}
// ===== نوافذ الحوار =====
document.body.insertAdjacentHTML('beforeend','<div id="ask" hidden></div>');
document.head.insertAdjacentHTML('beforeend','<style>#ask{position:fixed;left:50%;bottom:30%;transform:translateX(-50%);z-index:6;direction:rtl;background:#0d1626f2;border:1px solid #6f8fbf88;border-radius:14px;padding:12px 16px;color:#fff;font:700 15px/1.7 system-ui;text-align:center;min-width:260px;max-width:80vw}#ask button{margin:6px 5px 0;padding:8px 22px;border:0;border-radius:10px;font:800 15px system-ui;background:#f5a12a;color:#111}</style>');
let askT=null;
function ask(text,btns,auto){const a=$('#ask');clearTimeout(askT);a.innerHTML=text+'<div></div>';a.hidden=false;
 for(const[l,f]of btns){const b=document.createElement('button');b.textContent=l;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();a.hidden=true;f&&f();});a.lastChild.appendChild(b);}
 if(auto)askT=setTimeout(()=>{a.hidden=true;},auto);}
const say=(s,t)=>msgs.push({t:t||2.4,s});
function fine(list){const sum=list.reduce((a,f)=>a+f[1],0);save.money=Math.max(0,save.money-sum);persist();return sum;}
function violations(){const st=carState(save.car),l=[];
 if(EV.radar)l.push(['السرعة المفرطة (رادار)',4000]);if(st.tint>=2)l.push(['تظليل الزجاج',2000]);if(st.plate)l.push(['لوحة ترقيم متضررة',1500]);if(save.set.us)l.push(['أضواء US / ES غير قانونية',2500]);return l;}
function inspect(){EV.state='check';ask('👮 مساء الخير. رخصة السياقة وبطاقة تسجيل السيارة من فضلك.',[['تفضّل',()=>{const l=violations();
   const done=()=>{EV.state='done';EV.walk=null;EV.radar=false;};
   if(!l.length)ask('👮 وثائقك سليمة. تفضّل، رافقتك السلامة.',[['انطلق',done]]);
   else{const sum=fine(l);ask('🧾 محضر مخالفة<br>'+l.map(f=>f[0]+': '+fmt(f[1])+' دج').join('<br>')+'<br><b>المجموع: '+fmt(sum)+' دج</b>',[['انطلق',done]]);}}]]);}
// ===== منطق الأحداث =====
function evSim(dt){
 const s=P.st,v=Math.max(0,P.v),c=EV.cp;EV.t+=dt;
 if(carState(save.car).plate===undefined)carState(save.car).plate=0;
 // الحافلة المتوقفة عائق
 if(EV.bus){const ds=EV.stopS+9-P.s;if(Math.abs(ds)<8.2&&P.lat>6.6+EX()){const r=roadAt(P.s,6.6+EX());s.x=r.x;s.z=r.z;if(v>4)hit(3);s.vx*=.9;s.vz*=.9;}}
 // الرادار ثم نقطة التفتيش
 if(EV.cpOn){const rs=Math.max(60,c-280);
  if(EV.lastS<rs&&P.s>=rs){if(v*3.6>100){EV.radar=true;say('📸 التقطك الرادار!');AU.tone(1800,.1,.2);}else say('📡 رادار: السرعة القصوى 100');}
  if(EV.lastS<c-150&&P.s>=c-150)say('🚓 حاجز أمني أمامك، خفّف السرعة',3);
  if(EV.state==='idle'&&P.s>c-40&&P.s<c){if(save.set.us||EV.radar||Math.random()<.55){EV.state='called';EV.spot=c+28;ask('👮 توقّف على جانب الطريق، في المربع الأصفر.',[['حسنًا']],4000);AU.tone(2400,.1,.35);}else{EV.state='done';say('👮 تفضّل بالمرور');}}
  if(EV.state==='called'){
   if(Math.abs(P.s-EV.spot)<8&&P.lat>5+EX()&&Math.abs(P.v)<.8){EV.state='walk';EV.walk={s:EV.spot+2,lat:11.5+EX(),k:0};say('انتظر الشرطي…');}
   else if(P.s>EV.spot+30)startChase();}
  if(EV.state==='chase')chaseSim(dt);
  if(EV.state==='caught'){s.vx=s.vz=0;s.r=0;}
  if(EV.state==='walk'||EV.state==='check'){const w=EV.walk;if(w){w.k=Math.min(1,w.k+dt/3);w.lat=11.5+EX()+(Math.min(9.6+EX(),P.lat+1.7)-11.5-EX())*w.k;w.s=EV.spot+2+(P.s+.4-EV.spot-2)*w.k;if(w.k>=1&&EV.state==='walk')inspect();}
   s.vx=s.vz=0;s.r=0;}
  if(EV.free&&P.s>c+200&&(EV.state==='idle'||EV.state==='done')){EV.cp=c+5000+Math.random()*3000;
   for(const x of window.SIDE?SIDE.exits():[])if(EV.cp>x.s-350&&EV.cp<x.s+250)EV.cp=x.s+260; // بعيد على الدخلات
   if(EV.cp>W.len-200)EV.cpOn=false;EV.state='idle';}}
 EV.lastS=P.s;
 // سيارة خلفك تومض بالضوء العالي
 const me=P.car;
 // لا تلحق بك إلا سيارة قادرة فعلا على هذه السرعة
 const mk=(back,lat,v0,need)=>{const pool=CARS.filter(c=>c.vmax/3.6*.96>(need||0));if(!pool.length)return null;const k=pool[(Math.random()*pool.length)|0];v0=Math.min(v0,k.vmax/3.6*.96);return{id:k.id,c:k,s:P.s-back,lat,v:v0,spin:0,paint:[[.9,.9,.92],[.08,.08,.1],[.6,.06,.08],[.06,.2,.5]][(Math.random()*4)|0],t:0};};
 const calm=EV.state==='idle'||EV.state==='done';
 EV.rearT-=dt;if(EV.rearT<0&&!EV.rear&&!EV.ch&&calm&&P.s>90&&v>7){EV.rear=mk(32,P.lat,v+9,v+6);if(EV.rear)say('💡 سيارة خلفك تطلب المرور');else EV.rearT=15;}
 const a=EV.rear;if(a){a.t+=dt;const pv=a.v,ds=a.s-P.s,same=Math.abs(a.lat-P.lat)<2.2;
  a.flash=ds<0&&(a.t*4|0)%3===0;
  if(ds<-7&&same){a.v=Math.max(0,a.v+Math.max(-14*dt,Math.min(5*dt,v+(ds<-13?5:0)-a.v)));}
  else if(ds<0&&same){a.v=Math.min(a.v,v);}
  else{if(!a.passing){a.passing=true;a.fast=a.c.hp>me.hp&&a.c.vmax/3.6>v+8&&Math.random()<.6;say(a.fast?'😤 انطلق مسرعًا، سيارته أقوى':'👋 شكرًا على المرور');}a.v+=((a.fast?v+16:v+6)-a.v)*dt;}
  if(a.t>10&&!a.passing&&same){a.lat=otherLane(a.lat);}       // ييأس ويتجاوزك من المسار الآخر
  a.v=limitV(a.c,pv,a.v,dt);a.s+=a.v*dt;a.spin=(a.spin+a.v*dt/.32)%6.283;if(a.s-P.s>170||a.s-P.s<-90||a.s>W.len-20){EV.rear=null;EV.rearT=20+Math.random()*25;}}
 // تحدي السباق
 EV.chalT-=dt;if(EV.chalT<0&&!EV.ch&&!EV.rear&&calm&&v>6&&v<28&&P.s>60&&P.s<W.len-750){EV.ch=mk(18,otherLane(P.lat),v+6,v+6);if(EV.ch)EV.ch.mode='come';}
 const h=EV.ch;if(h){const ds=h.s-P.s,pv=h.v;h.t+=dt;
  if(h.mode==='come'){h.v+=((v+Math.max(-4,Math.min(7,-ds*.7)))-h.v)*Math.min(1,dt*2);
   if(Math.abs(ds)<3){h.mode='ask';h.t=0;ask('🏁 «تتسابق معي 500 متر؟»<br><small>'+h.c.name+' · الرهان 3000 دج</small>',[['نتسابق',()=>{h.mode='race';h.go=P.s+500;h.t=0;say('3… 2… 1… انطلق!',1.6);AU.tone(880,.15,.4);}],['لا',()=>{h.mode='leave';}]],7000);}}
  else if(h.mode==='ask'){h.v=Math.max(0,v);h.s+=(P.s-h.s)*dt;if(h.t>7)h.mode='leave';}
  else if(h.mode==='race'){h.v+=Math.max(0,accel(h.c,h.v,h.c.a0))*.85*dt;h.v=Math.min(h.v,h.c.vmax/3.6*.82);
   if(P.s>=h.go||h.s>=h.go){const win=P.s>=h.go;if(win)save.money+=3000;else save.money=Math.max(0,save.money-3000);persist();say(win?'🏆 فزت بالسباق! +3000 دج':'خسرت السباق، -3000 دج',3.5);h.mode='leave';}}
  else h.v+=(v+14-h.v)*dt*.6;
  h.v=limitV(h.c,pv,h.v,dt);h.s+=h.v*dt;h.spin=(h.spin+h.v*dt/.32)%6.283;
  for(const t of traffic)if(t.dir>0&&t.s-h.s>0&&t.s-h.s<14&&Math.abs(t.lat-h.lat)<2)h.lat+=(otherLane(t.lat)-h.lat)*dt*3;
  if(h.s-P.s>190||(h.mode==='leave'&&h.s-P.s<-60)||h.s>W.len-20){EV.ch=null;EV.chalT=35+Math.random()*30;}}
 for(const o of[EV.rear,EV.ch]){if(!o)continue;const ds=o.s-P.s,dl=o.lat-P.lat;if(Math.abs(ds)<4&&Math.abs(dl)<1.8){const side=dl>0?1:-1;o.lat=Math.max(2.4,Math.min((W.hi||8.8)-1.2,o.lat+side*dt*3));s.x-=W.Nr[P.idx][0]*side*dt*2;s.z-=W.Nr[P.idx][1]*side*dt*2;}}
}
// ===== مطاردة الشرطة =====
function startChase(){EV.state='chase';$('#ask').hidden=true;EV.chase={s:Math.max(8,P.s-38),lat:P.lat,v:Math.max(0,P.v)*.6,t:0,far:0,near:0,beep:0};say('🚨 لم تمتثل! الشرطة تطاردك',3.5);}
function chaseSim(dt){const q=EV.chase,gap=P.s-q.s,v=Math.max(0,P.v),top=Math.min(60,P.car.vmax/3.6*.93);q.t+=dt;
 const want=q.t<1?v*.6:gap>14?Math.min(top,v+12):gap>4?Math.min(top,v+3):Math.max(0,v-2);
 q.v+=Math.max(-18*dt,Math.min(8*dt,Math.min(want,66)-q.v));q.s=Math.min(W.len-6,q.s+q.v*dt);
 const goal=gap<9?(P.lat>4.8?P.lat-2.4:P.lat+2.4):Math.min((W.hi||8.8)-.6,Math.max(2,P.lat)),dl=Math.max(-3.5*dt,Math.min(3.5*dt,goal-q.lat));q.lat+=dl;q.turn=dl/dt/Math.max(q.v,8)*.7;
 q.beep-=dt;if(q.beep<0){q.beep=.45;q.hi=!q.hi;AU.tone(q.hi?960:720,.05*Math.max(.25,1-Math.abs(gap)/150),.4);}
 if(Math.abs(gap)<4.6&&Math.abs(q.lat-P.lat)<1.9){const side=P.lat>q.lat?1:-1;P.st.x+=W.Nr[P.idx][0]*side*dt*2.5;P.st.z+=W.Nr[P.idx][1]*side*dt*2.5;P.st.vx*=1-dt*.6;P.st.vz*=1-dt*.6;}
 q.near=Math.abs(gap)<8?q.near+dt:Math.max(0,q.near-dt*.5);q.far=gap>190?q.far+dt:0;
 if(q.t>1.5&&((Math.abs(gap)<10&&Math.abs(P.v)<6)||q.near>3)){EV.state='caught';q.v=0;q.turn=0;const sum=fine([['عدم الامتثال',6000],...violations()]);EV.radar=false;
  ask('🚔 أمسكت بك الشرطة!<br>مخالفة: <b>'+fmt(sum)+' دج</b>',[['ادفع وانطلق',()=>{EV.state='done';EV.chase=null;}]]);return;}
 if(q.far>4||q.t>75){EV.state='done';EV.chase=null;EV.radar=false;say('💨 أفلتَّ من الشرطة',3.5);}}
// ===== ربط الأحداث باللعبة =====
{const init0=initTraffic;initTraffic=function(n,f){init0(n,f);evReset();};
 const sim0=sim;sim=function(dt){const hard=shake;sim0(dt);if(game.on){evSim(dt);if(shake>hard+.3)carState(save.car).plate=1;}};
 const draw0=drawScene;drawScene=function(u,eye,fwd,q,dist,depth,player){draw0(u,eye,fwd,q,dist,depth,player);if(game.on&&EV&&(player||!depth))evDraw(u,depth,dist);};
 const fx0=effects;effects=function(cam,E,q,h,dt){fx0(cam,E,q,h,dt);if(!game.on||!EV)return;const add=[];
  const glow=(s,lat,dx,y,dz,col,size)=>{if(Math.abs(s-P.s)>260)return;const r=roadAt(s,lat),f=Math.sin(r.yaw),g=Math.cos(r.yaw);sprite(add,[r.x-g*dx+f*dz,r.y+y,r.z+f*dx+g*dz],col,.95,size);};
  if(EV.bus&&game.blink)for(const z of[-5.8,5.8])glow(EV.stopS+9,8.7+EX(),1.3,1,z,[1,.55,.05],1.1);
  if(EV.cpOn){const b=(time*5|0)%2,col=b?[.1,.3,1]:[1,.1,.08];glow(EV.cp-4,12.2+EX(),0,2.9,0,col,1.8);glow(EV.cp+9,11.8+EX(),0,1.65,0,b?[1,.1,.08]:[.1,.3,1],1.5);glow(EV.cp+3,-11.8-EX(),0,1.65,0,col,1.5);}
  const pc=EV.chase;if(pc){const b=(time*6|0)%2;glow(pc.s,pc.lat,-.45,1.65,0,b?[.1,.3,1]:[1,.1,.08],1.4);glow(pc.s,pc.lat,.45,1.65,0,b?[1,.1,.08]:[.1,.3,1],1.4);}
  const a=EV.rear;if(a&&a.flash)for(const x of[-.6,.6])glow(a.s,a.lat,x,.75,2.2,[1,.97,.9],2.4);
  if(add.length){gl.useProgram(fxP.p);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);fxDraw(add,gl.POINTS,true);gl.disable(gl.BLEND);gl.depthMask(true);}
  if(EV.state==='called'){const pts=[],p=(ds,lat)=>{const r=roadAt(EV.spot+ds,lat+EX());return[r.x,r.y+.06,r.z];};
   for(const[a0,a1,b0,b1]of[[-5,5,6,6.2],[-5,5,8.8,9],[-5,-4.6,6,9],[4.6,5,6,9]])for(const v of[p(a0,b0),p(a1,b0),p(a1,b1),p(a0,b0),p(a1,b1),p(a0,b1)])sprite(pts,v,[1,.85,.05],.95,0);
   gl.useProgram(fxP.p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);fxDraw(pts,gl.TRIANGLES);gl.disable(gl.BLEND);}};
 const fin0=finish;finish=function(){if(!EV.free)return fin0();const r=roadAt(20,2.9),s=P.st;s.x=r.x;s.z=r.z;s.psi=camYaw=r.yaw;P.s=20;P.idx=r.i;evReset();say('🔁 جولة جديدة');};
 const flash0=flashTraffic;flashTraffic=function(p){const before=traffic.map(t=>t.cd);flash0(p);traffic.forEach((t,i)=>{const k=CARS.find(c=>c.id===t.id);if(t.cd===3.5&&before[i]!==3.5&&t.mood!=='yield'&&k.hp>p.car.hp&&Math.random()<.5){t.mood='speed';t.moodT=6;t.base*=1.45;t.msg='🔥';}});};
 const end0=endRace;endRace=function(){$('#ask').hidden=true;end0();};
 const show0=show;show=function(n){show0(n);if(n!=='race')$('#ask').hidden=true;if(n==='setup'){const b=scr.querySelector('[data-start]');b.insertAdjacentHTML('beforebegin',`<button id="freeb">${save.race.free?'✔ ':''}وضع التجوال الحر</button>`);
   $('#freeb').onclick=e=>{e.stopPropagation();save.race.free=!save.race.free;persist();show('setup');};}};
}
show(screen);
