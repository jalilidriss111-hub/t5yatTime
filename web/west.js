'use strict';
// ===== معالم طريق الغرب (الخريطة الحقيقية): جبل زكار، وادي الشلف، الأمير عبد القادر بمعسكر =====
(()=>{
const at_=(seg,o)=>{const J=journeyInfo(),g=J.segs.find(x=>x.k===seg);return g.s0+o;};
const town=n=>{const t=DZR.towns.find(x=>x[3]===n);return at_(t[0],t[1]);};
const marks=()=>({zaccar:town('خميس مليانة')+500,chlef:town('الشلف')+600,emir:at_('mascara',2700)});
const spots=()=>{const m=marks();return[{s:m.zaccar,w:40,t:'منظر جبل زكار'},{s:m.chlef,w:40,t:'وادي الشلف'},{s:m.emir,w:46,t:'تمثال الأمير عبد القادر وشجرة الدردارة'}];};
function extra(J,c){const{s0,s1,h,b,box,at,tree}=c,{cone,peak}=EAST.kit(c),m=marks(),here=s=>s>=s0&&s<s1;
 // جبل زكار شمال الطريق، يعني على يمينك وأنت رايح لوهران
 for(let s=m.zaccar-600,i=0;s<m.zaccar+600;s+=130,i++)if(here(s))peak(s,270+(i%3)*30,75+(i%2)*25,55+(i%4)*14,[.26,.38,.22]);
 // وادي الشلف: الماء تحت وقوسين حديد فوق الطريق
 const q=m.chlef,steel=[.25,.42,.38];
 for(let s=q+60;s<q+140;s+=10)if(here(s))for(const d of[-1,1])b.quad(at(s,d*26,.02),at(s+10,d*26,.02),at(s+10,d*110,.02),at(s,d*110,.02),[.1,.34,.42],7);
 for(let s=q+60,i=0;s<q+140;s+=8,i++)if(here(s))for(const d of[-1,1]){const y=k=>1+13*Math.sin(Math.PI*k/10);b.quad(at(s,d*25,y(i)),at(s+8,d*25,y(i+1)),at(s+8,d*25,y(i+1)+.9),at(s,d*25,y(i)+.9),steel,0);box(h,s,d*25,0,.2,y(i),.2,steel,10);}
 // معسكر: الأمير على حصانه، وشجرة الدردارة
 const e=m.emir;if(here(e)){const stone=[.8,.76,.68],br=[.36,.27,.17],L_=62;
  box(h,e,L_,0,4,3.5,3,stone);box(h,e,L_,3.5,3.2,.5,2.3,stone);
  for(const v of[-1.5,1.5])for(const u of[-.6,.6])box(h,e+v,L_+u,4,.25,2,.25,br);
  box(h,e,L_,5.8,2.2,1.5,.9,br);box(h,e+2,L_,6.9,.5,1.9,.45,br);box(h,e+2.6,L_,8.4,.8,.55,.4,br);box(h,e-2.4,L_,5.6,.2,1.6,.2,br);
  box(h,e-.2,L_,7.3,.5,1.7,.5,[.88,.86,.8]);cone(e-.2,L_,.5,9,9.9,[.9,.9,.86],0,7,.2);box(h,e+.7,L_,8.2,1,.15,.15,[.75,.75,.78]);
  tree(e+30,L_+4,2.4);cone(e+30,L_+4,5,0,.5,stone,0,10,4.5);}}
window.WEST={spots,extra};
})();
