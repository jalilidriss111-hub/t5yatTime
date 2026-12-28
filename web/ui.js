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
const seg=(path,opts)=>{const[a,b]=path.split('.');return `<div class="seg">${opts.map(([v,l])=>`<button data-set="${path}" data-v='${JSON.stringify(v)}' class="${save[a][b]===v?'on':''}">${l}</button>`).join('')}</div>`;};
const row=(l,c)=>`<div class="set"><span>${l}</span>${c}</div>`;
const slider=(path,min,max)=>{const[a,b]=path.split('.');return `<input type="range" data-r="${path}" min="${min}" max="${max}" step="0.05" value="${save[a][b]}">`;};
function show(name){screen=name;
 $('#hud').hidden=name!=='race';
 if(name==='race'){scr.innerHTML='';return;}
 if(name==='main')scr.innerHTML=`<div class="logo"><h1>تخياط تايم</h1><h2>T5YAT TIME</h2><p>STREET RACING &amp; DRIFT</p></div><div class="money">💰 ${fmt(save.money)} دج</div>
  <div class="menu"><button class="go" data-go="setup">▶ ابدأ السباق / START RACE</button><button data-go="garage">🚗 المرآب / GARAGE</button><button data-go="shop">🛒 المتجر / SHOP</button><button data-go="settings">⚙ الإعدادات / SETTINGS</button></div>`;
 if(name==='setup'){const r=save.race,t=TRACKS.find(x=>x.id===r.track),card=(k,i,ic,l)=>`<button data-race="${k}" data-v="${i}" class="${r[k]===i?'on':''}"><b>${ic}</b>${l}</button>`;
  scr.innerHTML=win('اختر السباق / RACE SETUP',`<div class="setup"><div><canvas id="map" width="460" height="340"></canvas>
   <div class="row">${TRACKS.map(x=>`<button data-track="${x.id}" class="${x.id===r.track?'on':''}" style="padding:6px 10px">${x.name}</button>`).join('')}</div>
   <small>${t.desc} · ${(makePath(t.id).length*4/1000).toFixed(1)} KM · ${'★'.repeat(t.diff)}${save.best[t.id]?` · أفضل وقت ${clock(save.best[t.id])}`:''}</small></div>
   <div><span>الوقت / TIME</span><div class="cards">${card('time',0,'🌅','صباح')}${card('time',1,'🌇','غروب')}${card('time',2,'🌙','ليل')}</div>
   <span>الطقس / WEATHER</span><div class="cards">${card('weather',0,'☀️','مشمس')}${card('weather',1,'☁️','سحابي')}${card('weather',2,'🌧️','ممطر')}</div>
   <small>السيارة: ${CARS.find(c=>c.id===save.car).name}</small><button class="go" data-start>ابدأ السباق<br>START RACE ▶</button></div></div>`);drawMap($('#map'),r.track);}
 if(name==='settings'){const tabs=['التحكم','القرافيك','الصوت','اللعب'],s=save.set;
  const pages=[row('طريقة القيادة',seg('set.drive',[['easy','تحكم افتراضي (سهل)'],['real','تحكم حقيقي']]))+row('نوع المقود',seg('set.steer',[['arrows','أسهم'],['wheel','مقود'],['tilt','إمالة']]))+row('حساسية المقود',slider('set.sens',.5,1.6))+row('مساعدة المنعطفات',seg('set.assist',[[true,'ON'],[false,'OFF']]))+row('علبة السرعة',seg('set.gearbox',[['auto','آلية'],['manual','يدوية']]))+row('US / ES Lights (برتقالي ثابت)',seg('set.us',[[true,'ON'],[false,'OFF']])),
   row('الجودة',seg('set.q',[[0,'Low'],[1,'Medium'],[2,'High'],[3,'Ultra']]))+row('الإطارات FPS',seg('set.fps',[[30,'30'],[60,'60'],[90,'90']]))+row('المباني',seg('set.bld',[[true,'ON'],[false,'OFF']]))+row('الأشجار',seg('set.trees',[[true,'ON'],[false,'OFF']]))+row('الظلال',seg('set.shadows',[[true,'ON'],[false,'OFF']]))+row('أضواء الشوارع',seg('set.lamps',[[true,'ON'],[false,'OFF']]))+row('إنارة الطريق بفنارات السيارة',seg('set.beam',[[true,'ON'],[false,'OFF']]))+row('المرايا',seg('set.mirrors',[[true,'ON'],[false,'OFF']]))+row('التوهج',seg('set.bloom',[[true,'ON'],[false,'OFF']]))+row('دقة العرض',slider('set.res',.6,1))+row('تنعيم الحواف',seg('set.aa',[[true,'ON'],[false,'OFF']]))+row('عدّاد الأداء FPS',seg('set.meter',[[true,'ON'],[false,'OFF']]))+row('خفض الدقة تلقائيا عند اللاق',seg('set.auto',[[true,'ON'],[false,'OFF']]))+row('سرعة سيارات الزحمة',slider('set.npc',.6,1.5))+row('كثافة الزحمة',seg('set.traffic',[[0,'بدون'],[.5,'خفيفة'],[1,'عادية'],[1.5,'خانقة']]))+'<p style="opacity:.7;margin-top:8px">High: ظلال وتوهج. Ultra: رؤية أبعد وزحمة ومطر أكثر. إذا ارتفعت حرارة الهاتف فاختر Medium.</p>',
   row('صوت المحرك والمؤثرات',slider('set.sfx',0,1))+row('صوت التوربو (Blow-off)',seg('set.turbo',[[true,'ON'],[false,'OFF']]))+row('الموسيقى',slider('set.music',0,1)),
   row('كل السيارات مفتوحة (وضع التجربة)',seg('set.unlock',[[true,'ON'],[false,'OFF']]))+row('النيترو',seg('set.nitro',[['auto','آلي'],['manual','يدوي']]))+row('الزحمة',seg('set.traffic',[[.5,'خفيفة'],[1,'عادية'],[1.5,'خانقة']]))+
    '<p style="opacity:.6;margin-top:10px">خرائط الطرق: © OpenStreetMap contributors (ODbL) عبر Map2Model. نماذج السيارات: انظر CREDITS.txt</p>'];
  scr.innerHTML=win('الإعدادات / SETTINGS',`<div class="tabs">${tabs.map((t,i)=>`<button data-tab="${i}" class="${i===setTab?'on':''}">${t}</button>`).join('')}</div>${pages[setTab]}`);}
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
  stat=(n,v)=>`<div class="st"><span>${n}</span><i><b style="width:${Math.max(6,Math.min(v,1)*100)|0}%"></b></i></div>`,
  opt=(a,v,l,on,extra='')=>`<button data-g="${a}" data-v="${v}" class="${on?'on':''}" ${extra}>${l}</button>`,
  price=(key,p)=>st.parts.includes(key)||save.set.unlock?'':` · ${fmt(p)} دج`;
 const opts={paint:PAINTS.map((p,i)=>opt('paint',i,'',st.paint===i||(!st.paint&&!i),`style="background:${rgb(p)}"`).replace('class="','class="sw ')).join(''),
  tint:['شفاف','تظليل خفيف','تظليل متوسط','تظليل داكن'].map((l,i)=>opt('tint',i,l,st.tint===i)).join(''),
  rims:RIMS.map((p,i)=>opt('rim',i,'',st.rim===i,`style="background:${rgb(p)}"`).replace('class="','class="sw ')).join('')+[[.88,'16"'],[1,'17"'],[1.12,'18"'],[1.24,'19"']].map(([v,l])=>opt('rimSize',v,l,st.rimSize===v)).join(''),
  engine:opt('intake',1,'تنفس NA'+price('intake',8000),st.intake)+opt('turbo',1,'Turbo Kit'+price('turbo',30000),st.turbo)+opt('stage',0,'أصلي',st.stage===0)+opt('stage',1,'Stage 1'+price('stage1',12000),st.stage===1)+opt('stage',2,'Stage 2'+price('stage2',24000),st.stage===2)+
    `<button data-g="repair">🔧 صيانة (تآكل ${(st.wear*100)|0}%)</button>`,
  kit:opt('spoiler',0,'دون جناح',!st.spoiler)+opt('spoiler',1,'جناح رياضي'+price('spoiler',6000),st.spoiler)};
 scr.innerHTML=`<div class="gtitle">${screen==='shop'?'المتجر / SHOP':'المرآب / GARAGE'} · 💰 ${fmt(save.money)} دج</div>
 <div class="info"><h3>${c.name}</h3><div dir="ltr" style="text-align:right"><b>${t.hp} HP</b> · ${c.vmax} km/h · 0-100: ${c.z100}s</div><div>${c.drive==='A'?'دفع رباعي':c.drive==='R'?'دفع خلفي':'دفع أمامي'} · ${c.tag}</div>
  ${stat('السرعة',(c.vmax-130)/150)}${stat('الإقلاع',(14.5-c.z100)/10.7)}${stat('التماسك',(c.lat-.7)/1.05)}${stat('الثبات',c.stab)}${stat('المقود',(c.turn-2)/11)}
  <div>السعر: ${c.price?fmt(c.price)+' دج':'مجانية (سيارة البداية)'}</div></div>
 <div class="dyno"><b>داينو / DYNO</b><canvas id="dyno" width="360" height="190"></canvas>
  <div>دخان العادم <input type="range" id="smoke" min="0" max="1" step="0.05" value="${st.smoke}" style="width:55%"></div>
  <button class="go" data-go="${own?'main':''}" ${own?'data-pick':'data-buy'} style="width:100%;font-size:inherit">${own?(save.car===gCar?'✔ سيارتك الحالية · رجوع':'اختيار السيارة'):`شراء · ${fmt(c.price)} دج`}</button></div>
 <div class="gbot"><div class="tabs">${[['paint','الطلاء'],['tint','تظليل الزجاج'],['rims','الجنوط'],['engine','المحرك'],['kit','الهيكل']].map(([k,l])=>`<button data-gtab="${k}" class="${gTab===k?'on':''}">${l}</button>`).join('')}<button data-go="main">✕</button></div>
  <div class="opts">${own?opts[gTab]:'🔒 اشترِ السيارة لتتمكن من تعديلها'}</div>
  <div id="carlist">${CARS.map(x=>`<button data-car="${x.id}" class="${x.id===gCar?'on':''}">${isOwned(x.id)?'':'🔒 '}${x.name}</button>`).join('')}</div></div>`;
 drawDyno($('#dyno'),c,powerMult(st)*(1-Math.max(0,st.wear-.5)*.6),st.turbo);
 const l=$('#carlist'),on=l.querySelector('.on');l.scrollLeft+=on.getBoundingClientRect().left-l.getBoundingClientRect().left-l.clientWidth/2;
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
 if(d.go){if(d.go==='garage'||d.go==='shop')gCar=save.car;if(d.go==='main'&&game.on)endRace();show(d.go);return;}
 if(d.tab){setTab=+d.tab;show('settings');}
 if(d.set){const[a,k]=d.set.split('.');save[a][k]=JSON.parse(d.v);persist();if(k==='steer'&&save.set.steer==='tilt')askTilt();show('settings');applySettings();}
 if(d.race){save.race[d.race]=+d.v;persist();show('setup');}
 if(d.track){save.race.track=d.track;persist();show('setup');}
 if(d.start!==undefined)startRace();
 if(d.resume!==undefined){game.paused=false;show('race');}
 if(d.gtab){gTab=d.gtab;garageUI();}
 if(d.car){gCar=d.car;garageUI();}
 if(d.g){const st=carState(gCar),v=+d.v,buy=(key,p)=>{if(save.set.unlock||st.parts.includes(key))return true;if(save.money<p){toast(`تحتاج ${fmt(p)} دج`);return false;}save.money-=p;st.parts.push(key);return true;};
  if(d.g==='paint'||d.g==='tint'||d.g==='rim'||d.g==='rimSize')st[d.g]=v;
  if(d.g==='intake'&&(st.intake||buy('intake',8000)))st.intake=!st.intake;
  if(d.g==='turbo'&&(st.turbo||buy('turbo',30000)))st.turbo=!st.turbo;
  if(d.g==='stage'&&(!v||buy('stage'+v,v*12000)))st.stage=v;
  if(d.g==='spoiler'&&(!v||buy('spoiler',6000)))st.spoiler=!!v;
  if(d.g==='repair'){const cost=Math.round(st.wear*12000);if(save.set.unlock||save.money>=cost){if(!save.set.unlock)save.money-=cost;st.wear=0;st.plate=0;toast('عاد المحرك كالجديد 🔧');}else toast(`تحتاج ${fmt(cost)} دج`);}
  persist();garageUI();}
});
scr.addEventListener('input',e=>{const t=e.target;if(t.dataset.r){const[a,k]=t.dataset.r.split('.');save[a][k]=+t.value;persist();}if(t.id==='smoke'){carState(gCar).smoke=+t.value;persist();}});
