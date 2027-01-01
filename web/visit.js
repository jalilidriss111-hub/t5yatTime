'use strict';
// ===== دخلات للمعالم (الشرق والوسط) + رحلة من الشرق للغرب =====
(()=>{
// [المدينة، إزاحة، عمق الباركينغ، الاسم] — على اليمين في اتجاه الذهاب
const SPOTS={1:[['setif',0,38,'عين الفوارة'],['constantine',0,40,'جسر سيدي مسيد'],['constantine',420,50,'مسجد الأمير عبد القادر'],['annaba',250,44,'كنيسة القديس أوغستين']],
 2:[['chiffa',250,46,'استراحة قردة الشفة'],['medea',250,44,'مدينة المدية'],['bahbah',500,46,'جبل الملح']]};
const list=()=>{if(!W||!W.journey||W.rev)return[];const e=W.east;if(!e)return W.real&&window.WEST?WEST.spots():[];const D=e===2?CDATA:EDATA;return SPOTS[e].map(([k,o,w,t])=>({s:EAST.S0+D.at[k]+o,w,t}));};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const width=(v,s)=>{const d=s-v.s;return d<-130||d>130?20:20+(v.w-20)*smooth((d+130)/70)*smooth((130-d)/70);};
const gap=s=>list().some(v=>Math.abs(s-v.s)<120);
const clear=(s,lat)=>lat>0&&list().some(v=>Math.abs(s-v.s)<150&&lat<v.w+8);
function draw(c){const{s0,s1,h,at,box}=c;for(const v of list()){
 for(let s=v.s-130;s<v.s+130;s+=8)if(s>=s0&&s<s1){const a=width(v,s),e=width(v,s+8);if(a>24.2||e>24.2){h.quad(at(s,24.2,.02),at(s,Math.max(24.2,a),.02),at(s+8,Math.max(24.2,e),.02),at(s+8,24.2,.02),[.24,.25,.28],1);
   if(Math.abs(s-v.s)<50&&s%16<8)h.quad(at(s,v.w-9,.04),at(s,v.w-2,.04),at(s+.25,v.w-2,.04),at(s+.25,v.w-9,.04),[.93,.93,.9],9);}}
 const b=v.s-160;if(b>=s0&&b<s1){box(h,b,26,0,.15,4.5,.15,[.6,.62,.66],10);box(h,b,26,4.5,1.6,1.6,.15,[.08,.3,.68],10);}}}
let told=null,seen=null;
const sm=sim;sim=function(dt){
 for(const v of list()){const d=P.s-v.s;if(d>-320&&d<-180&&told!==v.t){told=v.t;msgs.push({t:3.5,s:'↗ دخلة '+v.t+': شد اليمين'});}
  if(Math.abs(d)<130){W.hi=Math.max(W.hi||8.8,width(v,P.s));if(P.lat>27&&seen!==v.t){seen=v.t;msgs.push({t:3,s:'📍 وصلت لـ '+v.t});}}}
 // الرحلة: كي يكمل الشرق ويوصل العاصمة يكمل للغرب
 if(save.race.trip&&game.on&&W.journey&&W.east===1&&W.rev&&P.s>W.len-EAST.S0-150){save.race.east=0;save.race.rev=false;persist();switching=true;startRace({});switching=false;msgs.push({t:4,s:'وصلت العاصمة! نكملو للغرب — وهران ↑'});return;}
 sm(dt);};
let switching=false;
addEventListener('DOMContentLoaded',()=>{
 const st=startRace;startRace=function(o){if(save.race.trip&&!game.on&&!switching){save.race.east=1;save.race.rev=true;save.race.track='mosque';save.race.free=true;}return st.apply(this,arguments);};
 const ui0=setupUI;setupUI=function(){ui0.apply(this,arguments);const dir=scr.querySelector('[data-dir]');if(!dir)return;
  const b=document.createElement('button');b.className=save.race.trip?'on':'';b.textContent='رحلة: شرق ← وسط (العاصمة) ← غرب';b.style.cssText='margin:0 0 8px;width:100%';
  b.onclick=e=>{e.stopPropagation();save.race.trip=!save.race.trip;if(save.race.trip){save.race.east=1;save.race.rev=true;save.race.track='mosque';save.race.free=true;}else save.race.rev=false;persist();show('setup');};
  dir.parentNode.parentNode.insertBefore(b,dir.parentNode);};});
// أي اختيار آخر للطريق يلغي الرحلة
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-dir],[data-track],[data-route]'))save.race.trip=false;},true);
window.VISIT={gap,clear,draw};
})();
