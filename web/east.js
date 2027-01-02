'use strict';
// ===== طريق الشرق: العاصمة ← البويرة ← البرج ← سطيف ← قسنطينة ← سكيكدة ← عنابة (مسار من OSM، المعالم بالكود) =====
(()=>{
const S0=3200; // حلقة المقام قبل الطريق
const GREEN=[[.28,.45,.2],[.35,.5,.22],[.42,.5,.25]],GOLD=[[.62,.54,.3],[.55,.5,.28],[.68,.58,.34]],ROCKY=[[.5,.42,.3],[.42,.38,.26],[.56,.46,.32]],PLAIN=[[.66,.57,.33],[.58,.52,.3],[.5,.5,.28]];
const Z=[ // اسم، من، إلى (مدن المسار)، الأرض
 ['e_alger','algiers',.5,{gr:GREEN,tree:1.4,hill:26,city:1}],['e_bouira',.5,'bibans',{gr:GREEN,tree:1.5,hill:80}],['e_bibans','bibans','bordj',{gr:ROCKY,tree:.5,hill:70}],
 ['e_bordj','bordj','setif',{gr:PLAIN,tree:.3,hill:16}],['e_setif','setif','eulma',{gr:GOLD,tree:.5,hill:12,city:1}],['e_eulma','eulma','constantine',{gr:PLAIN,tree:.4,hill:22}],
 ['e_const','constantine','skikda',{gr:ROCKY,tree:.7,hill:55,city:1}],['e_skikda','skikda','annaba',{gr:GREEN,tree:1.6,hill:48,river:.5}],['e_annaba','annaba','end',{gr:GREEN,tree:1,hill:30,city:1}]];
const at_=k=>k===.5?S0+EDATA.at.bouira*.5:k==='end'?S0+EDATA.psi.length*4+900:S0+EDATA.at[k];

function path(W,Q){const P=W.P.slice(0,801),Y=W.Y.slice(0,801),T_=W.T.slice(0,801),Nr=W.Nr.slice(0,801),segs=[{k:'mosque',s0:0,s1:S0}];let x=P[800][0],z=P[800][1];
 const step=p=>{const tx=Math.sin(p),tz=Math.cos(p);x+=tx*4;z+=tz*4;P.push([x,z]);Y.push(0);T_.push([tx,tz]);Nr.push([-tz,tx]);};
 for(const d of Q.data.psi)step(d);const a=Q.data.psi[Q.data.psi.length-1];for(let i=0;i<Q.tail;i++)step(a);
 for(const[k,f,t,o]of Q.zones)segs.push(Object.assign({k,s0:Q.pos(f),s1:Q.pos(t)},o));
 return{P,Y,T:T_,Nr,segs};}

function signs(J,rev,len){const L=[],B=[.08,.3,.68],G=[.04,.36,.18];
 const add=(s,t,sub,col)=>L.push({s:rev?len-s:s,t,sub:sub+' ↑',col:col||G});
 const c=EDATA.at,m=k=>S0+c[k];
 const go=[[S0+80,'الطريق السيار شرق','البويرة'],[m('bouira')-250,'ولاية البويرة ترحب بكم','البرج'],[m('bibans')-200,'أبواب الحديد - البيبان','البرج'],[m('bordj')-200,'ولاية برج بوعريريج','سطيف'],[m('setif')-300,'سطيف - عين الفوارة','العلمة'],[m('eulma')-200,'العلمة','قسنطينة'],[m('constantine')-400,'قسنطينة - مدينة الجسور','سكيكدة'],[m('skikda')-200,'ولاية سكيكدة','عنابة'],[m('annaba')-500,'ولاية عنابة ترحب بكم','عنابة']];
 const back=[[m('annaba')+300,'عنابة','سكيكدة'],[m('skikda')+200,'ولاية سكيكدة','قسنطينة'],[m('constantine')+400,'قسنطينة','سطيف'],[m('eulma')+200,'العلمة','سطيف'],[m('setif')+300,'سطيف','البرج'],[m('bordj')+200,'ولاية برج بوعريريج','البويرة'],[m('bouira')+250,'ولاية البويرة','الجزائر العاصمة'],[S0+900,'ولاية الجزائر ترحب بكم','الجزائر العاصمة']];
 for(const[s,t,sub]of rev?back:go)add(s,t,sub,s===S0+80?B:G);
 return L;}

function kit(c){const{b}=c;
 const cone=(s,lat,r,y0,y1,col,mat,n=7,top=0)=>{const p=c.F(s,lat),q=(i,rad,y)=>{const a=i/n*6.2832;return[p.x+Math.cos(a)*rad,y,p.z+Math.sin(a)*rad];};
  for(let i=0;i<n;i++)b.quad(q(i,r,y0),q(i+1,r,y0),q(i+1,top,y1),q(i,top,y1),col.map(v=>v*(.82+.18*Math.cos(i/n*6.2832))),mat||0);};
 // جبل غير منتظم: حلقات بنقاط مشوشة باش ما يبانش هرم
 const peak=(s,lat,r,H,col,snow)=>{if(window.CITY&&!c.rigid&&!CITY.free(c,s,lat,r))return;const p=c.F(s,lat),n=11,hs=(i,k)=>{const v=Math.sin((i%n)*12.9898+k*78.233+s*.137+lat*.071)*43758.5453;return v-Math.floor(v);};
  const R=[[1.05,-1],[.8,.3],[.55,.6],[.3,.82],[.08,.97]],q=(i,k)=>{const a=i/n*6.2832,[rr,yy]=R[k],m=.7+hs(i,k)*.6;return[p.x+Math.cos(a)*r*rr*m,k?H*yy*(.75+hs(i,k+7)*.4):-1,p.z+Math.sin(a)*r*rr*m];};
  for(let k=0;k<4;k++)for(let i=0;i<n;i++){const w=snow&&k>=2,base=w?[.9,.92,.96]:col,f=.78+hs(i,k+3)*.3;b.quad(q(i,k),q(i+1,k),q(i+1,k+1),q(i,k+1),base.map(v=>Math.min(1,v*f)),w?0:3);}
  const top=[p.x,H,p.z];for(let i=0;i<n;i++)b.tri(q(i,4),q(i+1,4),top,snow?[.95,.97,1]:col,0);};
 return{cone,peak};}

// ---- المعالم: تتبنى مع القطعة لي فيها، بإحداثيات الذهاب ----
function extra(J,c){const{s0,s1,h,b,box,at,house,tree}=c,m=k=>S0+EDATA.at[k],here=s=>s>=s0&&s<s1;
 const{cone,peak}=kit(c);
 // جبال جرجرة بالثلج على يسارك
 for(let s=m('bouira')-1400,i=0;s<m('bouira')+900;s+=120,i++)if(here(s))peak(s,-(150+(i%3)*30),75+(i%2)*25,58+(i%4)*16,[.34,.36,.3],true);
 // البيبان: جدران صخرية على الجنبين
 for(let s=m('bibans')-500,i=0;s<m('bibans')+600;s+=55,i++)if(here(s))for(const d of[-1,1]){const w=(i*7+(d>0?3:0))%5;peak(s,d*(58+w*6),24+w*3,30+w*9,[.6,.44,.28]);}
 // سطيف: عين الفوارة
 const f=m('setif');if(here(f)){const c1=window.CITY?CITY.ctx(c,'setif',f,46):c,{at,box,tree}=c1,{cone}=kit(c1);for(let s=f-16;s<f+16;s+=8)b.quad(at(s,28,.03),at(s+8,28,.03),at(s+8,56,.03),at(s,56,.03),[.78,.74,.66],0);
  cone(f,46,8,0,1.1,[.75,.72,.68],0,10,7);cone(f,46,8,1.1,1.15,[.2,.55,.75],7,10,0);cone(f,46,2.8,1,9,[.86,.84,.8],0,8,1.2);cone(f,46,3.4,8.6,9.4,[.86,.84,.8],0,8,2.6);
  box(h,f,46,9.4,.6,3.6,.6,[.9,.88,.84]);box(h,f,46,13,.45,1,.45,[.9,.88,.84]);
  for(const[u,v]of[[-12,42],[12,42],[-12,60],[12,60]])tree(f+u,v,.8);}
 // قسنطينة: جسر سيدي مسيد المعلق فوق الوادي
 const q=m('constantine'),rock=[.58,.46,.32];
 for(let s=q-200,i=0;!window.CITY&&s<q+200;s+=34,i++)if(here(s)){for(const l of[72,178])peak(s,l+(i%3)*5,22,20+(i%4)*4,rock);b.quad(at(s,88,.05),at(s+34,88,.05),at(s+34,162,.05),at(s,162,.05),[.1,.32,.4],7);}
 if(here(q)&&!window.CITY){const deck=34,A=64,Bm=186;
  for(let l=A;l<Bm;l+=8)box(h,q,l+4,deck,4.1,1,3.2,[.55,.5,.44]);
  for(const l of[A+14,Bm-14]){for(const v of[-3.6,3.6])box(h,q+v,l,0,1.6,deck+22,1.4,[.78,.68,.5]);box(h,q,l,deck+18,1.4,2.4,5,[.78,.68,.5]);}
  const a=A+14,z=Bm-14,y=l=>deck+3+19*Math.pow((l-(a+z)/2)/((z-a)/2),2);
  for(const v of[-3,3]){for(let l=a;l<z-1;l+=(z-a)/14){const e=l+(z-a)/14;b.quad(at(q+v,l,y(l)),at(q+v,e,y(e)),at(q+v,e,y(e)+.5),at(q+v,l,y(l)+.5),[.2,.22,.26],0);b.quad(at(q+v,l,deck+1),at(q+v,l+.25,deck+1),at(q+v,l+.25,y(l)),at(q+v,l,y(l)),[.2,.22,.26],0);}}}
 // مسجد الأمير عبد القادر
 const mq=q+420;if(here(mq)&&!window.PLACES){const W_=[.92,.89,.82];box(h,mq,75,0,19,11,24,W_,18);box(h,mq,75,11,11,5,11,W_,18);
  cone(mq,75,10,16,21,[.3,.55,.45],0,12,7);cone(mq,75,7,21,26,[.3,.55,.45],0,12);
  for(const v of[-27,27]){box(h,mq+v,56,0,2.6,46,2.6,W_,18);box(h,mq+v,56,46,3.2,1.4,3.2,W_);box(h,mq+v,56,47.4,1.6,10,1.6,W_);cone(mq+v,56,1.9,57.4,66,[.3,.55,.45],0,8);}}
 // عنابة: كنيسة القديس أوغستين فوق التلة، والبحر على اليسار
 const an=m('annaba')+250;
 if(here(an)){const c2=window.CITY?CITY.ctx(c,'annaba',an,105):c,{box,tree}=c2,{cone}=kit(c2);const W_=[.93,.9,.84];cone(an,105,55,-.5,22,[.3,.45,.22],3,12,30);box(h,an,105,22,11,14,22,W_,18);box(h,an-16,105,22,6,26,6,W_,18);box(h,an+16,105,22,6,20,6,W_,18);
  cone(an,105,9,36,46,[.72,.33,.2],0,10);cone(an-16,105,4.4,48,60,[.72,.33,.2],0,8);for(let i=0;i<14;i++)tree(an-60+i*9,52+(i%3)*4,.8);}
 for(let s=Math.max(s0,m('annaba')-300);s<s1;s+=20){b.quad(at(s,-150,.02),at(s+20,-150,.02),at(s+20,-170,.02),at(s,-170,.02),[.85,.77,.58],0);b.quad(at(s,-170,.01),at(s+20,-170,.01),at(s+20,-700,.01),at(s,-700,.01),[.07,.3,.48],7);}}

// save.race.east: 0 الغرب، 1 الشرق، 2 الوسط
const R=()=>+save.race.east===2?window.CENTER:{data:EDATA,zones:Z,pos:at_,tail:225,signs,extra,name:['الجزائر ← عنابة','عنابة ← الجزائر']};
window.EAST={S0,kit,path:W=>path(W,R()),signs:(J,rev,len)=>R().signs(J,rev,len),extra:(J,c)=>R().extra(J,c),name:rev=>R().name[rev?1:0]};
// ---- اختيار الوجهة في شاشة الإعداد ----
addEventListener('DOMContentLoaded',()=>{const ui0=setupUI;setupUI=function(){ui0.apply(this,arguments);const dir=scr.querySelector('[data-dir]');if(!dir)return;const e=+save.race.east||0;
 const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;margin:8px 0;flex-wrap:wrap';const cur=+e||0;
 row.innerHTML=['الغرب: وهران','الشرق: عنابة','الوسط: الجلفة'].map((t,i)=>`<button data-route class="${cur===i?'on':''}">${t}</button>`).join('');
 [...row.children].forEach((btn,i)=>btn.onclick=ev=>{ev.stopPropagation();save.race.east=i;save.race.track='mosque';save.race.free=true;persist();show('setup');});
 dir.parentNode.parentNode.insertBefore(row,dir.parentNode);
 if(e)for(const d of scr.querySelectorAll('[data-dir]'))d.innerHTML=d.innerHTML.replace(/وهران/g,cur===2?'الجلفة':'عنابة');};});
})();
