'use strict';
// ===== طريق الوسط: العاصمة ← البليدة ← الشفة ← المدية ← البرواقية ← حاسي بحبح ← الجلفة =====
(()=>{
const S0=EAST.S0,m=k=>S0+CDATA.at[k];
const GREEN=[[.28,.45,.2],[.35,.5,.22],[.42,.5,.25]],GORGE=[[.24,.38,.18],[.3,.42,.2],[.4,.4,.28]],VINE=[[.38,.46,.2],[.6,.47,.28],[.33,.45,.18]],STEPPE=[[.7,.6,.4],[.64,.54,.34],[.74,.65,.46]];
const zones=[['c_alger','algiers','blida',{gr:GREEN,tree:1.4,hill:18,city:1}],['c_blida','blida','chiffa',{gr:GREEN,tree:1.8,hill:60,city:1}],['c_chiffa','chiffa','medea',{gr:GORGE,tree:1.6,hill:75}],
 ['c_medea','medea','berrouaghia',{gr:VINE,tree:1,hill:45,city:1}],['c_berr','berrouaghia','bahbah',{gr:PLAIN(),tree:.35,hill:30}],['c_steppe','bahbah','djelfa',{dry:1,gr:STEPPE,tree:.08,hill:14}],['c_djelfa','djelfa','end',{dry:1,gr:STEPPE,tree:.15,hill:10,city:1}]];
function PLAIN(){return[[.64,.56,.33],[.56,.5,.3],[.5,.5,.28]];}
const pos=k=>k==='end'?m('djelfa')+900:m(k);

function signs(J,rev,len){const go=[[S0+80,'الطريق السيار شمال - جنوب','البليدة'],[m('blida')-300,'البليدة - مدينة الورود','المدية'],[m('chiffa')-150,'مضيق الشفة - احذر القردة','المدية'],[m('medea')-150,'ولاية المدية ترحب بكم','البرواقية'],[m('berrouaghia')-200,'البرواقية','الجلفة'],[m('bahbah')-200,'حاسي بحبح','الجلفة'],[m('djelfa')-400,'ولاية الجلفة ترحب بكم','الجلفة']];
 const back=[[m('djelfa')+400,'الجلفة','حاسي بحبح'],[m('bahbah')+200,'حاسي بحبح','البرواقية'],[m('berrouaghia')+200,'البرواقية','المدية'],[m('medea')+200,'المدية','البليدة'],[m('chiffa')+150,'مضيق الشفة','البليدة'],[m('blida')+300,'البليدة','الجزائر العاصمة'],[S0+900,'ولاية الجزائر ترحب بكم','الجزائر العاصمة']];
 return(rev?back:go).map(([s,t,sub],i)=>({s:rev?len-s:s,t,sub:sub+' ↑',col:!rev&&!i?[.08,.3,.68]:[.04,.36,.18]}));}

function extra(J,c){const{s0,s1,h,b,box,at,house,tree}=c,{cone,peak}=EAST.kit(c),here=s=>s>=s0&&s<s1,every=(a,e,d,f)=>{for(let s=a,i=0;s<e;s+=d,i++)if(here(s))f(s,i);};
 // الأطلس البليدي (الشريعة) على يسارك، بالثلج
 every(m('blida')-700,m('blida')+800,130,(s,i)=>peak(s,-(155+(i%3)*30),75+(i%2)*25,62+(i%4)*14,[.24,.36,.22],true));
 // مضيق الشفة: جدران صخرية خضرا، الوادي، وقردة على الصخور
 every(m('chiffa')-250,m('medea')-200,48,(s,i)=>{for(const d of[-1,1]){if(d>0&&Math.abs(s-m('chiffa')-250)<170)continue;peak(s,d*(56+(i*7+(d>0?3:0))%5*4),24+(i%3)*4,32+(i%5)*8,i%2?[.4,.38,.3]:[.28,.38,.2]);}});
 every(m('chiffa')-240,m('medea')-210,20,s=>b.quad(at(s,-34,.02),at(s+20,-34,.02),at(s+20,-27,.02),at(s,-27,.02),[.12,.38,.45],7));
 every(m('chiffa')-100,m('chiffa')+500,75,(s,i)=>{const l=i%2?-27:37,fur=[.42,.28,.16];box(h,s,l,0,.6,.5,.6,[.55,.5,.42]);box(h,s,l,.5,.22,.55,.2,fur);box(h,s,l,1.05,.18,.32,.17,fur);box(h,s,l,1.1,.08,.18,.19,[.75,.58,.45]);});
 // مئذنة المدية
 const md=m('medea')+250;if(here(md)){const w=[.92,.89,.82],{box,cone}=window.CITY?(q=>({box:q.box,cone:EAST.kit(q).cone}))(CITY.ctx(c,'medea',md,60)):{box:c.box,cone:EAST.kit(c).cone};box(h,md,60,0,12,8,12,w,18);cone(md,60,7,8,14,[.3,.55,.45],0,10);box(h,md,48,0,2.2,30,2.2,w,18);cone(md,48,2.6,30,37,[.3,.55,.45],0,8);}
 // جبل الملح
 const salt=m('bahbah')+1500;for(const[o,l,r,H]of[[0,140,60,44],[70,165,45,34],[-70,160,40,28]])if(here(salt+o))peak(salt+o,l,r,H,[.78,.68,.6],true);
 // سهوب الجلفة: خيمة وقطيع غنم
 every(m('bahbah')+960,m('djelfa')-150,420,(s,i)=>{const d=i%2?-1:1;cone(s,d*62,7,0,3.4,[.36,.2,.14],0,6,.4);
  for(let k=0;k<14;k++){const u=s+14+(k*37%23),v=d*(40+(k*53%27));box(h,u,v,.35,.4,.6,.75,[.94,.92,.86]);box(h,u+.85,v,.75,.2,.4,.25,[.14,.11,.09]);for(const p of[-.5,.5])box(h,u+p,v,0,.25,.35,.08,[.14,.11,.09]);}});}

window.CENTER={data:CDATA,zones,pos,tail:225,signs,extra,name:['الجزائر ← الجلفة','الجلفة ← الجزائر']};
})();
