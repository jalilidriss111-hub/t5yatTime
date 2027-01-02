'use strict';
// ===== دخلات للمعالم (الشرق والوسط) + رحلة من الشرق للغرب =====
(()=>{
// [المدينة، إزاحة، عمق الباركينغ، الاسم] — على اليمين في اتجاه الذهاب
const SPOTS={1:[['setif',0,38,'عين الفوارة'],['constantine',0,40,'جسر سيدي مسيد'],['constantine',420,50,'مسجد الأمير عبد القادر'],['annaba',250,44,'كنيسة القديس أوغستين']],
 2:[['chiffa',250,46,'استراحة قردة الشفة'],['medea',250,44,'مدينة المدية'],['bahbah',500,46,'جبل الملح']]};
const list=()=>{if(!W||!W.journey||W.rev)return[];const e=W.east;if(!e)return W.real&&window.WEST?WEST.spots():[];if((e===1||e===2)&&window.CITY)return CITY.spots();const D=e===2?CDATA:EDATA;return SPOTS[e].map(([k,o,w,t])=>({s:EAST.S0+D.at[k]+o,w,t}));};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
// الدخلة: طريق يتفرع من الأوتوروت حتى المعلم ويرجع يلتحق بيه. o الحافة الخارجية، وعرضها 8 م
const R=220,out=(v,d)=>20+(v.w-20)*smooth((d+R)/120)*smooth((R-d)/120);
const gap=s=>list().some(v=>Math.abs(s-v.s)<R);
const clear=(s,lat)=>lat>0&&list().some(v=>Math.abs(s-v.s)<R+10&&lat<v.w+8);
function draw(c){const{s0,s1,h,at,box}=c,ASPH=[.19,.2,.23],WH=[.93,.93,.9],RAIL=[.74,.77,.81];
 for(const v of list()){
  for(let d=-R;d<R;d+=8){const s=v.s+d;if(s<s0||s>=s1)continue;const a=out(v,d),e=out(v,d+8);if(a<24.4&&e<24.4)continue;
   const ia=Math.max(24.2,a-8),ie=Math.max(24.2,e-8),band=(l0,m0,l1,m1,y,col,m)=>h.quad(at(s,l0,y),at(s,l1,y),at(s+8,m1,y),at(s+8,m0,y),col,m);
   band(ia,ie,Math.max(24.2,a),Math.max(24.2,e),.05,ASPH,1);band(a-.4,e-.4,a-.15,e-.15,.08,WH,9);
   if(!(v.city&&d>=-16&&d<16))h.quad(at(s,a+.4,.5),at(s+8,e+.4,.5),at(s+8,e+.4,1),at(s,a+.4,1),RAIL,10);
   if(ia>24.4||ie>24.4){band(24.2,24.2,ia,ie,.04,[.3,.46,.22],3);band(ia+.15,ie+.15,ia+.4,ie+.4,.08,WH,9);
    h.quad(at(s,ia-.4,.4),at(s+8,ie-.4,.4),at(s+8,ie-.4,.85),at(s,ia-.4,.85),RAIL,10);
    h.quad(at(s,24.2,.4),at(s+8,24.2,.4),at(s+8,24.2,.85),at(s,24.2,.85),RAIL,10);}}
  for(const o of[-300,-190]){const b=v.s+o;if(b>=s0&&b<s1){box(h,b,26,0,.15,4.5,.15,[.6,.62,.66],10);box(h,b,26,4.5,1.6,1.6,.15,[.08,.3,.68],10);}}}}
let told=null,seen=null;
const sm=sim;sim=function(dt){
 let cur=null;
 for(const v of list()){const d=P.s-v.s;if(d>-520&&d<-260&&told!==v.t){told=v.t;msgs.push({t:3.5,s:'↗ دخلة '+v.t+': شد اليمين'});}
  if(Math.abs(d)<R){cur=v;W.hi=Math.max(W.hi||8.8,out(v,d));if(Math.abs(d)<60&&P.lat>27&&seen!==v.t){seen=v.t;msgs.push({t:3,s:'📍 وصلت لـ '+v.t});}}}
 // الرحلة: كي يكمل الشرق ويوصل العاصمة يكمل للغرب
 if(save.race.trip&&game.on&&W.journey&&W.east===1&&W.rev&&P.s>W.len-EAST.S0-150){save.race.east=0;save.race.rev=false;persist();switching=true;startRace({});switching=false;msgs.push({t:4,s:'وصلت العاصمة! نكملو للغرب — وهران ↑'});return;}
 sm(dt);
 // الجزيرة بين الأوتوروت والدخلة: ما تتعداهاش
 if(cur&&game.on){const inner=out(cur,P.s-cur.s)-8.4,lat=P.lat;if(inner>25&&lat>23.4&&lat<inner){const to=lat<(23.4+inner)/2?23.4:inner,i=P.idx;P.st.x+=W.Nr[i][0]*(to-lat);P.st.z+=W.Nr[i][1]*(to-lat);P.lat=to;}}};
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
