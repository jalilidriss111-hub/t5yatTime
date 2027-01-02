'use strict';
// ===== القوائم =====
const $=s=>document.querySelector(s),scr=$('#screen');
let screen='main',setTab=0,gTab='paint',gCar=save.car;
const PAINTS=[null,[.93,.94,.96],[.07,.07,.09],[.55,.58,.62],[.75,.04,.05],[.03,.2,.62],[.02,.45,.5],[.1,.4,.15],[.98,.72,.03],[.95,.4,.02],[.4,.1,.55],[.9,.35,.55]];
const RIMS=[null,[.82,.84,.88],[.08,.08,.09],[.85,.66,.22],[.75,.08,.06],[.1,.35,.8]];
const rgb=c=>c?`rgb(${c.map(v=>v*255|0)})`:'conic-gradient(#888,#eee,#888)';
const look=id=>{const s=carState(id);return{paint:s.paint?PAINTS[s.paint]:null,rim:s.rim?RIMS[s.rim]:null,rimSize:s.rimSize,tint:[.15,.45,.75,1][s.tint],spoiler:s.spoiler};};
const fmt=n=>Math.round(n).toLocaleString('en');
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;scr.appendChild(d);setTimeout(()=>d.remove(),2200);}
const win=(title,body,back='main')=>`<div class="win"><div class="bar"><span>${title}</span><button data-go="${back}">✕</button></div><div class="body">${body}</div></div>`;
const ico=d=>`<svg class="ic" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const IC={flag:'M5 3h2v18H5zm3 1h11l-2 4 2 4H8z',map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zm6 0v10l6 2V8z',car:'M5 11l1.5-5h11L19 11h1v7h-2v2h-2v-2H8v2H6v-2H4v-7zm2.4-.5h9.2L15.5 8h-7zM7 13a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm10 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z',gear:'M10 2h4l.5 3 2 1 2.800-1.2 2 3.500-2.300 1.900v2.600l2.300 1.900-2 3.500-2.800-1.200-2 1-.5 3h-4l-.5-3-2-1-2.800 1.200-2-3.500L5 12.800v-2.600L2.700 8.300l2-3.500L7.500 6l2-1zm2 6.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z',info:'M12 2a10 10 0 100 20 10 10 0 000-20zm-1.300 8h2.600v7h-2.600zm0-4h2.600v2.600h-2.600z'};
const brand=`<div class="brand"><b>تخياط تايم</b><i>T5YAT TIME</i></div>`;
const head=(title,left='')=>`<div class="hd">${brand}<h1>${title}</h1><div class="hdl">${left}<button data-go="main">رجوع ←</button></div></div>`;
const coins=()=>`<span class="chip">الرصيد: <b>${fmt(save.money)} دج</b></span>`;
const seg=(path,opts)=>{const[a,b]=path.split('.');return `<div class="seg">${opts.map(([v,l])=>`<button data-set="${path}" data-v='${JSON.stringify(v)}' class="${save[a][b]===v?'on':''}">${l}</button>`).join('')}</div>`;};
const card=(l,c)=>`<div class="sc"><span>${l}</span>${c}</div>`;
const tgl=(l,path)=>{const[a,b]=path.split('.'),v=!!save[a][b];return card(l,`<button class="tgl${v?' yes':''}" data-set="${path}" data-v="${!v}"><i></i>${v?'تفعيل':'إيقاف'}</button>`);};
const pct=(v,max)=>Math.round(v/max*100)+'%';
const slider=(l,path,min,max)=>{const[a,b]=path.split('.');return card(l,`<div class="sl"><input type="range" data-r="${path}" data-max="${max}" min="${min}" max="${max}" step="0.05" value="${save[a][b]}"><output>${pct(save[a][b],max)}</output></div>`);};
let setSnap=null;
function settingsUI(){const tabs=['العرض والقرافيك','الصوت والموسيقى','التحكم والقيادة','إعدادات اللعب'],icons=['🖥','🎵','🎮','🕹'];
 const sec=(t,h)=>`<h3>${t}</h3><div class="grid3">${h}</div>`;
 const pages=[sec('إعدادات الرسوميات والجرافيكس',card('جودة الرسوميات',seg('set.q',[[0,'منخفضة'],[1,'متوسطة'],[2,'عالية'],[3,'فائقة']]))+card('معدل الإطارات',seg('set.fps',[[30,'30'],[60,'60'],[90,'90']]))+slider('دقة العرض','set.res',.6,1)+tgl('الظلال','set.shadows')+tgl('التوهج','set.bloom')+tgl('تنعيم الحواف','set.aa')+tgl('المباني','set.bld')+tgl('الأشجار','set.trees')+tgl('الضباب والسحاب','set.haze')+tgl('أضواء الشوارع','set.lamps')+tgl('فنارات تنير الطريق','set.beam')+tgl('المرايا','set.mirrors')+tgl('عدّاد الأداء FPS','set.meter')+tgl('خفض الدقة عند اللاق','set.auto')),
  sec('الصوت والموسيقى',slider('المحرك والمؤثرات','set.sfx',0,1)+slider('الموسيقى','set.music',0,1)+tgl('صوت التوربو','set.turbo')),
  sec('التحكم والقيادة',card('نمط القيادة',seg('set.drive',[['easy','سهل'],['real','واقعي']]))+card('نوع المقود',seg('set.steer',[['arrows','أسهم'],['wheel','مقود'],['tilt','إمالة']]))+slider('حساسية المقود','set.sens',.5,1.6)+card('علبة السرعة',seg('set.gearbox',[['auto','آلية'],['manual','يدوية']]))+tgl('مساعد المنعطفات','set.assist')+card('النيترو',seg('set.nitro',[['auto','آلي'],['manual','يدوي']]))),
  sec('إعدادات اللعب',card('كثافة الزحمة',seg('set.traffic',[[0,'بدون'],[.5,'خفيفة'],[1,'عادية'],[1.5,'خانقة']]))+slider('سرعة سيارات الزحمة','set.npc',.6,1.5)+tgl('كل السيارات مفتوحة','set.unlock'))];
 const old=scr.querySelector('.panel'),top=old&&old.dataset.tab==setTab?old.scrollTop:0;
 scr.innerHTML=`<div class="page">${head('إعدادات اللعبة — الخيارات العامة')}<div class="setw"><div class="panel" data-tab="${setTab}">${pages[setTab]}</div>
  <div class="side">${tabs.map((t,i)=>`<button data-tab="${i}" class="${i===setTab?'on':''}">${icons[i]} ${t}</button>`).join('')}</div></div>
  <div class="ft"><button data-sreset>استعادة الإعدادات الافتراضية</button><span></span><button data-scancel>إلغاء</button><button class="go" data-go="main">حفظ وتطبيق التغييرات</button></div></div>`;
 scr.querySelector('.panel').scrollTop=top;}
function setupUI(){const r=save.race,t=TRACKS.find(x=>x.id===r.track),mode=(k,i,l)=>`<button data-race="${k}" data-v="${i}" class="${r[k]===i?'on':''}">${l}</button>`,rev=!!(r.rev&&r.free&&r.track==='mosque');
 scr.innerHTML=`<div class="page">${head('إعدادات السباق — اختيار المسار والظروف',coins())}<div class="race">
  <div class="panel tracks"><h3>اختيار المسار والمدينة</h3><div class="tgrid"><button data-city="algiers" class="tc"><span>🏙️ العاصمة الحقيقية 1:1</span></button><button data-city="oran" class="tc"><span>🏙️ وهران الحقيقية 1:1</span></button>${TRACKS.map(x=>`<button data-track="${x.id}" class="tc${x.id===r.track?' on':''}"><span>${x.name}</span><canvas data-mini="${x.id}" width="180" height="100"></canvas></button>`).join('')}</div>
   <small>${t.desc}${save.best[t.id]?` · أفضل وقت ${clock(save.best[t.id])}`:''}</small></div>
  <div class="opt"><div class="panel"><h3>الوقت والطقس</h3><div class="cards">${mode('time',0,'☀️ صباح')}${mode('time',1,'🌇 غروب')}${mode('time',2,'🌙 ليل')}</div><div class="cards">${mode('weather',0,'مشمس')}${mode('weather',1,'غائم')}${mode('weather',2,'ممطر')}</div></div>
   <div class="panel"><h3>اتجاه المسار</h3><div class="cards"><button data-dir="0" class="${rev?'':'on'}">ذهاب →</button><button data-dir="1" class="${rev?'on':''}">↩ وهران ← العاصمة</button></div>
    <div class="cards"><button data-free class="${r.free?'on':''}">${r.free?'✔ ':''}وضع التجوال الحر</button><button data-real class="${r.real&&!+r.east?'on':''}">${r.real&&!+r.east?'✔ ':''}الخريطة الحقيقية (تجريبية)</button></div><small>السيارة: ${CARS.find(c=>c.id===save.car).name}</small></div>
   <div class="cards act"><button class="go" data-start>🏁 ابدأ السباق</button><button data-go="garage">تخصيص المركبة</button></div></div></div></div>`;
 for(const c of scr.querySelectorAll('[data-mini]'))drawMini(c,c.dataset.mini);}
function drawMini(c,id){let P_;try{P_=makePath(id);}catch(e){return;}const g=c.getContext('2d');let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const[x,z]of P_){a=Math.min(a,x);b=Math.min(b,z);e=Math.max(e,x);f=Math.max(f,z);}
 const s=Math.min((c.width-24)/(e-a||1),(c.height-20)/(f-b||1)),X=x=>c.width/2+(x-(a+e)/2)*s,Y=z=>c.height/2-(z-(b+f)/2)*s;g.lineJoin=g.lineCap='round';
 for(const[w,col,n]of[[7,'#dfe6ee',P_.length],[3,'#f5862a',P_.length>>1]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let i=0;i<n;i++)i?g.lineTo(X(P_[i][0]),Y(P_[i][1])):g.moveTo(X(P_[i][0]),Y(P_[i][1]));g.stroke();}
 g.fillStyle='#fff';g.beginPath();g.arc(X(P_[0][0]),Y(P_[0][1]),6,0,7);g.fill();}
function show(name){const prev=screen;screen=name;
 $('#hud').hidden=name!=='race';
 if(name==='race'){scr.innerHTML='';return;}
 if(name==='main'){const b=(attr,cls,t,sub,ic)=>`<button ${attr} class="${cls}"><span><b>${t}</b><small>${sub}</small></span>${ic}</button>`;
  scr.innerHTML=`<div class="home"><div class="top"><span class="chip">v1.4.2 (بيتا)</span><button data-go="settings" class="chip">${ico(IC.gear)}</button>${coins()}</div>
  <div class="season">الموسم الأول: سباقات الشوارع • عِش الإثارة في عالم مفتوح!</div>${brand}
  <div class="menu">${b('data-start','go main','ابدأ اللعب 🔥','دخول العالم المفتوح والسباقات',ico(IC.flag))+b('data-go="setup"','','اختيار المسار والظروف','تحديد المسار والطقس وتوقيت السباق',ico(IC.map))+b('data-go="garage"','','مرآب السيارات','اختيار وتعديل المركبات والقطع',ico(IC.car))+b('data-go="settings"','','إعدادات اللعبة','تخصيص التحكم، الجرافيك والصوت',ico(IC.gear))+b('data-go="about"','','حول اللعبة','نبذة عن اللعبة والمطور',ico(IC.info))}</div>
  <div class="foot"><span>T5YAT TIME - نسخة التجريبية v1.4.2</span><span>© 2027 T5YAT TIME — STREET RACING &amp; DRIFT. جميع الحقوق محفوظة</span></div></div>`;}
 if(name==='about')scr.innerHTML=win('حول اللعبة',`<p style="line-height:1.9">تخياط تايم لعبة تخياط جزائرية: قُد سيارتك وسط الزحمة، تجاوز المنافسين وانتبه للشرطة.<br>تأخذك الطرق إلى أماكن من الجزائر مثل الجزائر العاصمة ووهران ومقام الشهيد والشريعة وبني تامو.<br>تم تطوير اللعبة بواسطة <bdi>J-X-Devv</bdi>.</p>`);
 if(name==='setup')setupUI();
 if(name==='settings'){if(prev!=='settings')setSnap=JSON.stringify(save.set);settingsUI();}
 if(name==='garage'||name==='shop')garageUI();
}
function drawMap(c,id){const g=c.getContext('2d'),d=TRACKDATA[id],k=un64(d.k,Uint8Array),P=makePath(id);
 let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const[x,z]of P){a=Math.min(a,x);b=Math.min(b,z);e=Math.max(e,x);f=Math.max(f,z);}
 const s=Math.min((c.width-60)/(e-a),(c.height-60)/(f-b)),X=x=>c.width/2+(x-(a+e)/2)*s,Y=z=>c.height/2-(z-(b+f)/2)*s;
 for(let j=0;j<d.nz;j++)for(let i=0;i<d.nx;i++){const v=k[j*d.nx+i];if(v){g.fillStyle=v===1?'#27523a':'#2b5b86';g.fillRect(X(i*d.cell),Y((j+1)*d.cell),d.cell*s+1,d.cell*s+1);}}
 g.lineJoin=g.lineCap='round';const line=(w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();P.forEach(([x,z],i)=>i?g.lineTo(X(x),Y(z)):g.moveTo(X(x),Y(z)));g.stroke();};
 line(12,'#f5a12a55');line(5,'#ffd27a');
 for(const[p,col]of[[P[0],'#3c6'],[P[P.length-1],'#f73']]){g.fillStyle=col;g.beginPath();g.arc(X(p[0]),Y(p[1]),9,0,7);g.fill();}}
function garageUI(){
 const c=CARS.find(x=>x.id===gCar),st=carState(gCar),own=isOwned(gCar),t=tunedCar(gCar),
  stat=(n,v,l)=>`<div class="st"><span>${n}</span><i><b style="width:${Math.max(6,Math.min(v,1)*100)|0}%"></b></i><em dir="ltr">${l}</em></div>`,
  opt=(a,v,l,on,extra='')=>`<button data-g="${a}" data-v="${v}" class="${on?'on':''}" ${extra}>${l}</button>`,
  price=(key,p)=>st.parts.includes(key)||save.set.unlock?'':` · ${fmt(p)} دج`,grp=(n,h)=>`<div class="grp"><b>${n}</b><div>${h}</div></div>`;
 const sw=(a,list,on)=>list.map((p,i)=>`<button data-g="${a}" data-v="${i}" class="sw${on(i)?' on':''}" style="background:${rgb(p)}"></button>`).join('');
 const opts={paint:grp('الطلاء الرئيسي',sw('paint',PAINTS,i=>st.paint===i||(!st.paint&&!i)))+grp('تظليل النوافذ',['شفاف','خفيف','متوسط','داكن'].map((l,i)=>opt('tint',i,l,st.tint===i)).join('')),
  engine:grp('المحرك',opt('intake',1,'تنفس NA'+price('intake',40000),st.intake)+opt('turbo',1,'Turbo Kit'+price('turbo',150000),st.turbo)+opt('stage',0,'أصلي',st.stage===0)+opt('stage',1,'Stage 1'+price('stage1',60000),st.stage===1)+opt('stage',2,'Stage 2'+price('stage2',120000),st.stage===2)+``)+`<canvas id="dyno" width="360" height="190"></canvas>`,
  hidden:grp('الأضواء',opt('o_fog',1,'أونتيبريار: '+(save.opt.fog?'شاعل':'طافي'),save.opt.fog)+opt('o_alt',1,'كلينيوتو وأونتيبريار بالتناوب',save.opt.alt)+opt('o_hbrev',1,'أضواء الرجوع مع الفار العالي',save.opt.hbrev))+grp('مود US / ES',save.opt.es?opt('o_us',1,save.set.us?'ES شاعل':'ES طافي',save.set.us):opt('o_es',1,`شراء مود ES · ${fmt(5000)} دج`,false)),
  rims:grp('لون الجنوط',sw('rim',RIMS,i=>st.rim===i))+grp('المقاس',[[.88,'16"'],[1,'17"'],[1.12,'18"'],[1.24,'19"']].map(([v,l])=>opt('rimSize',v,l,st.rimSize===v)).join('')),
  kit:grp('الجناح الخلفي',opt('spoiler',0,'دون جناح',!st.spoiler)+opt('spoiler',1,'جناح رياضي'+price('spoiler',30000),st.spoiler))+grp('دخان العادم',`<input type="range" id="smoke" min="0" max="1" step="0.05" value="${st.smoke}">`)};
 const oldList=scr.querySelector('#carlist'),oldTop=oldList?oldList.scrollTop:null;
 scr.innerHTML=`<div class="garage">${head('مرآب السيارات — اختيار وتعديل المركبة',coins())}
 <div class="cust"><h3>تخصيص وتعديل السيارة</h3><div class="gt">${[['paint','الطلاء والزجاج'],['engine','الأداء والمحرك'],['rims','الجنوط والإطارات'],['kit','الهيكل والدخان'],['hidden','Options cachées']].map(([k,l])=>`<button data-gtab="${k}" class="${gTab===k?'on':''}">${l}</button>`).join('')}</div>
  <div class="gopts">${own?opts[gTab]||opts.paint:'🔒 اشترِ السيارة لتتمكن من تعديلها'}</div>
  <button class="go" data-go="${own?'main':''}" ${own?'data-pick':'data-buy'}>${own?(save.car===gCar?'✔ سيارتك الحالية':'تأكيد واختيار السيارة'):`شراء · ${fmt(c.price)} دج`}</button></div>
 <div class="stats"><div class="cn">${c.name} · ${c.tag}</div>${stat('السرعة القصوى',(c.vmax-130)/150,c.vmax+' km/h')}${stat('التسارع',(14.5-c.z100)/10.7,'0-100: '+c.z100+'s')}${stat('التماسك',(c.lat-.7)/1.05,'')}${stat('الثبات',c.stab,'')}${stat('المقود',(c.turn-2)/11,'')}${stat('قوة المحرك',t.hp/400,t.hp+' HP')}</div>
 <div class="list"><h3>اختيار السيارة</h3><div id="carlist">${CARS.map(x=>`<button data-car="${x.id}" class="${x.id===gCar?'on':''}">${x.id===save.car?'<em>الحالية</em>':''}<b>${x.name}</b><small>${isOwned(x.id)?'✔ ':'🔒 '+fmt(x.price)+' دج · '}${x.vmax} km/h</small></button>`).join('')}</div>
  <button data-go="setup">← اختيار المسار</button></div></div>`;
 const cv=$('#dyno');if(cv)drawDyno(cv,c,powerMult(st)*(1-Math.max(0,st.wear-.5)*.6),st.turbo);
 const l=$('#carlist'),on=l.querySelector('.on');if(oldTop!==null)l.scrollTop=oldTop;else l.scrollTop+=on.getBoundingClientRect().top-l.getBoundingClientRect().top-l.clientHeight/3;
}
function curve(hp,rpm,turbo){const x=rpm/6800,tq=turbo?Math.min(1,.45+Math.max(0,rpm-1500)/1500*.55)*(1-Math.max(0,x-.65)*.75):.72+.28*Math.sin(Math.PI*Math.min(x,.95)*.9);
 let peak=0;for(let r=1000;r<=6800;r+=100){const q=r/6800,t=turbo?Math.min(1,.45+Math.max(0,r-1500)/1500*.55)*(1-Math.max(0,q-.65)*.75):.72+.28*Math.sin(Math.PI*Math.min(q,.95)*.9);peak=Math.max(peak,t*r);}
 const Tq=tq*hp*7127/peak;return[Tq*rpm/7127,Tq];}
function drawDyno(cv,c,mult,turbo){const g=cv.getContext('2d'),W_=cv.width,H=cv.height,baseT=!!c.tc||/RS|Golf|Clio|TDI/.test(c.name),hp=c.hp*mult,max=Math.max(hp,c.hp)*1.75;
 g.strokeStyle='#ffffff18';for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,H*i/5);g.lineTo(W_,H*i/5);g.stroke();}
 const line=(h,tb,k,col,dash)=>{g.strokeStyle=col;g.lineWidth=2.5;g.setLineDash(dash?[5,4]:[]);g.beginPath();for(let r=1000;r<=6800;r+=100){const v=curve(h,r,tb)[k],x=(r-1000)/5800*W_,y=H-14-v/(k?max*1.5:max)*(H-30);r>1000?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();};
 line(c.hp,baseT,0,'#888',1);line(c.hp,baseT,1,'#567',1);line(hp,baseT||turbo,0,'#ffb13b');line(hp,baseT||turbo,1,'#48b8ff');g.setLineDash([]);
 const pk=(h,tb)=>{let p=0,t=0;for(let r=1000;r<=6800;r+=100){const[a,b]=curve(h,r,tb);p=Math.max(p,a);t=Math.max(t,b);}return[p|0,t|0];};
 const a=pk(c.hp,baseT),b=pk(hp,baseT||turbo);g.font='bold 22px sans-serif';g.fillStyle='#ffb13b';g.fillText(`HP ${a[0]} → ${b[0]}`,8,24);g.fillStyle='#48b8ff';g.fillText(`Nm ${a[1]} → ${b[1]}`,8,50);g.fillStyle='#889';g.fillText('1000',2,H-2);g.fillText('6800 rpm',W_-62,H-2);}
const clock=t=>`${String(t/60|0).padStart(2,'0')}:${String(t%60|0).padStart(2,'0')}.${(t*10%10)|0}`;
scr.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;AU.init();const d=b.dataset;
 if(d.pick!==undefined){save.car=gCar;persist();show('main');return;}
 if(d.buy!==undefined){const c=CARS.find(x=>x.id===gCar);if(save.money>=c.price){save.money-=c.price;save.owned.push(gCar);save.car=gCar;persist();toast('مبارك لك السيارة الجديدة 🎉');}else toast('المال لا يكفي، اربحه في السباقات');show(screen);return;}
 if(game.on&&screen==='settings'&&(d.go==='main'||d.scancel!==undefined)){if(d.scancel!==undefined)save.set=JSON.parse(setSnap);persist();backToPause();return;}
 if(d.ctl!==undefined)setTab=2;
 if(d.unstick!==undefined){const r=roadAt(P.s,(W.lanes||[2.9])[0]),s=P.st;s.x=r.x;s.z=r.z;s.psi=r.yaw;s.vx=s.vz=s.r=0;game.paused=false;show('race');return;}
 if(d.go){if(d.go==='garage'||d.go==='shop')gCar=save.car;if(d.go==='main'&&game.on)endRace();show(d.go);return;}
 if(d.tab){setTab=+d.tab;show('settings');}
 if(d.set){const[a,k]=d.set.split('.');save[a][k]=JSON.parse(d.v);persist();if(k==='steer'&&save.set.steer==='tilt')askTilt();show('settings');applySettings();}
 if(d.race){save.race[d.race]=+d.v;persist();show('setup');}
 if(d.track){save.race.track=d.track;persist();show('setup');}
 if(d.city){Object.assign(save.race,{east:1,rev:false,spot:null,trip:false,track:'mosque',free:true,real:false});persist();Promise.resolve(startRace({})).then(()=>setTimeout(()=>TOWN.visit(d.city),300));}
 if(d.dir!==undefined){save.race.rev=d.dir==='1';if(save.race.rev){save.race.track='mosque';save.race.free=true;}persist();show('setup');}
 if(d.real!==undefined){save.race.real=!(save.race.real&&!+save.race.east);if(save.race.real){save.race.east=0;save.race.trip=false;save.race.track='mosque';save.race.free=true;}persist();show('setup');}
 if(d.free!==undefined){save.race.free=!save.race.free;persist();show('setup');}
 if(d.sreset!==undefined){save.set={...DEF.set};persist();applySettings();settingsUI();}
 if(d.scancel!==undefined){save.set=JSON.parse(setSnap);persist();applySettings();show('main');}
 if(d.start!==undefined)startRace();
 if(d.resume!==undefined){game.paused=false;show('race');}
 if(d.gtab){gTab=d.gtab;garageUI();}
 if(d.car){gCar=d.car;garageUI();}
 if(d.g){const st=carState(gCar),v=+d.v,buy=(key,p)=>{if(save.set.unlock||st.parts.includes(key))return true;if(save.money<p){toast(`تحتاج ${fmt(p)} دج`);return false;}save.money-=p;st.parts.push(key);return true;};
  if(d.g==='paint'||d.g==='tint'||d.g==='rim'||d.g==='rimSize')st[d.g]=v;
  if(d.g==='intake'&&(st.intake||buy('intake',40000)))st.intake=!st.intake;
  if(d.g==='turbo'&&(st.turbo||buy('turbo',150000)))st.turbo=!st.turbo;
  if(d.g==='stage'&&(!v||buy('stage'+v,v*60000)))st.stage=v;
  if(d.g==='spoiler'&&(!v||buy('spoiler',30000)))st.spoiler=!!v;
  if(d.g==='repair'){const cost=(st.blown?60000:Math.round(st.wear*12000));if(save.set.unlock||save.money>=cost){if(!save.set.unlock)save.money-=cost;st.wear=0;st.blown=false;st.plate=0;toast('عاد المحرك كالجديد 🔧');}else toast(`تحتاج ${fmt(cost)} دج`);}
  if(['o_fog','o_alt','o_hbrev'].includes(d.g)){const k=d.g.slice(2);save.opt[k]=!save.opt[k];}
  if(d.g==='o_es'){if(save.money>=5000){save.money-=5000;save.opt.es=true;save.set.us=true;applySettings();toast('شريت مود ES 🎉');}else toast(`تحتاج ${fmt(5000)} دج`);}
  if(d.g==='o_us'){save.set.us=!save.set.us;applySettings();}
  persist();garageUI();}
});
scr.addEventListener('input',e=>{const t=e.target;if(t.dataset.r){const[a,k]=t.dataset.r.split('.');save[a][k]=+t.value;persist();const o=t.nextElementSibling;if(o&&t.dataset.max)o.textContent=pct(+t.value,+t.dataset.max);}if(t.id==='smoke'){carState(gCar).smoke=+t.value;persist();}});
