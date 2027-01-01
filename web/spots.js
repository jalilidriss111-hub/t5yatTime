'use strict';
// ===== طرقات بالأرقام لكل ولاية: تبدا مباشرة قدّام ولايتك بلا ما تمشي الطريق كامل =====
(()=>{
// [مفتاح، الاسم، الطريق: 0 غرب 1 شرق 2 وسط، الوصف]
const SPOTS=[['blida','البليدة',0,'دخلة بني تامو نحو الشريعة'],['aindefla','عين الدفلى',0,'خميس مليانة'],['chlef','الشلف',0,'وادي الشلف'],['relizane','غليزان',0,'وادي رهيو'],['mascara','معسكر',0,'سيق'],['oran','وهران',0,'الباهية ودخلة سانتا كروز'],
 ['bouira','البويرة',1,'جبال جرجرة'],['bordj','برج بوعريريج',1,'الهضاب'],['setif','سطيف',1,'عين الفوارة'],['constantine','قسنطينة',1,'جسر سيدي مسيد ومسجد الأمير عبد القادر'],['skikda','سكيكدة',1,'الطبيعة الخضرا'],['annaba','عنابة',1,'كنيسة القديس أوغستين والبحر'],
 ['chiffa','الشفة',2,'الوادي والقردة'],['medea','المدية',2,'وسط المدينة'],['berrouaghia','البرواقية',2,'طريق الجنوب'],['djelfa','الجلفة',2,'السهوب وجبل الملح']];
const first=TRACKS.length+1,cur=()=>save.race.track==='mosque'&&save.race.free&&!save.race.trip&&SPOTS.find(x=>x[0]===save.race.spot);
const startAt=([k,,road])=>{if(road){const D=road===2?CDATA:EDATA;return EAST.S0+D.at[k]-(k==='bahbah'?0:520);}
 const g=journeyInfo().segs.find(x=>x.k===k);return g.s0+(k==='oran'?40:k==='blida'?600:80);};
addEventListener('DOMContentLoaded',()=>{
 const it=initTraffic;initTraffic=function(n,from){const v=cur();
  if(v&&W.journey&&!W.rev){const s=Math.max(100,Math.min(W.len-400,startAt(v))),lat=(W.lanes||[2.9])[0],r=roadAt(s,lat);
   P.s=from=s;P.lat=lat;P.y=r.y;P.idx=r.i;P.st.x=r.x;P.st.z=r.z;P.st.psi=camYaw=r.yaw;journeyStream(s);msgs.push({t:3,s:'📍 '+v[1]});}
  return it.call(this,n,from);};
 const ui0=setupUI;setupUI=function(){ui0.apply(this,arguments);const grid=scr.querySelector('.tgrid');if(!grid)return;const v=cur();
  SPOTS.forEach((x,i)=>{const b=document.createElement('button');b.className='tc'+(v===x?' on':'');b.innerHTML='<span>طريق '+(first+i)+': '+x[1]+'</span>';
   b.onclick=e=>{e.stopPropagation();Object.assign(save.race,{spot:x[0],east:x[2],track:'mosque',free:true,rev:false,trip:false});persist();const y=grid.scrollTop;show('setup');const g2=scr.querySelector('.tgrid');if(g2)g2.scrollTop=y;};grid.appendChild(b);});
  if(v){const m=grid.querySelector('[data-track="mosque"]');if(m)m.classList.remove('on');const d=grid.parentNode.querySelector('small');if(d)d.textContent=v[1]+': '+v[3]+' — تبدا مباشرة من تم';}};});
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-dir],[data-track],[data-route],[data-free],[data-real]')){save.race.spot=null;}},true);
})();
