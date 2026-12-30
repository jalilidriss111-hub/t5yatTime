'use strict';
// ===== هاتف اللاعب: كاميرا، لقطة (صور)، ربط السيارة، يوتيوب، التعليق على المكيف، وشاشة الطابلو =====
const PHONE=(()=>{
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('t5p_'+k));localStorage.setItem('t5p_'+k,JSON.stringify(v));}catch(e){}return null;};
const S={state:'off',app:'home',paired:!!store('paired'),photos:store('photos')||[],wall:store('wall')||0,video:null,item:null,playing:false,started:false,hole:false,q:'',msg:'',results:[],snap:false};
const WALLS=[['#0d2a55','#3a1458'],['#3b0d0d','#d35400'],['#063b2b','#0f9d7a'],['#111111','#444a55']];
let wallImg=null;const loadWall=()=>{if(typeof S.wall==='string'){wallImg=new Image();wallImg.src=S.wall;}else wallImg=null;};loadWall();
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e;};
const btn=el('button','','📱'),ph=el('div','ph'),scrn=el('div','phs'),yt=el('div','ytbox'),vol=el('div','vol');
btn.id='phbtn';ph.id='phone';btn.hidden=ph.hidden=yt.hidden=vol.hidden=true;
ph.appendChild(scrn);document.body.append(btn,ph,yt,vol);
const on=(e,f)=>e.addEventListener('click',ev=>{ev.stopPropagation();f(ev);});
for(const e of[ph,vol,btn])for(const t of['pointerdown','keydown'])e.addEventListener(t,ev=>ev.stopPropagation());
const b=(label,f,c)=>{const x=el('button',c,label);on(x,f);return x;};
function setVolume(v){save.set.music=v;persist();ytCmd('setVolume',[Math.round(v*100)]);}
const frameEl=()=>yt.firstChild;
function ytPost(m){const f=frameEl();if(f&&f.contentWindow)f.contentWindow.postMessage(JSON.stringify(m),'*');}
function ytCmd(func,args){ytPost({event:'command',func,args:args||[]});}
// الصفحة 480×270 دائما (المشغل لا يشتغل إذا كان صغيرا جدا) ثم نصغرها بالتحويل فوق المكان المطلوب
function play(v){if(typeof v==='string')v={id:v,t:'',c:''};S.video=v.id;S.item=v;S.playing=false;S.started=false;S.paused=false;yt.innerHTML='';const f=el('iframe');
 f.allow='autoplay; encrypted-media';f.referrerPolicy='strict-origin-when-cross-origin';
 f.src=`https://www.youtube.com/embed/${v.id}?autoplay=1&playsinline=1&enablejsapi=1&rel=0&fs=0`;
 f.onload=()=>{ytPost({event:'listening',id:1,channel:'widget'});setTimeout(()=>ytCmd('setVolume',[Math.round(save.set.music*100)]),900);};yt.appendChild(f);
 store('hist2',[v,...hist().filter(x=>x.id!==v.id)].slice(0,12));render();}
const hist=()=>store('hist2')||(store('hist')||[]).map(id=>({id,t:'',c:''}));
function step(){const l=S.results.length?S.results:hist(),i=l.findIndex(x=>x.id===S.video),n=l[(i+1)%l.length];if(n&&n.id!==S.video)play(n);}
function setPlaying(p){if(p)S.started=true;if(S.playing===p)return;S.playing=p;const x=scrn.querySelector('.mpp');if(x)x.textContent=p?'⏸':'▶';}
function toggle(){ytCmd(S.playing?'pauseVideo':'playVideo');}
addEventListener('message',e=>{const f=frameEl();if(!f||e.source!==f.contentWindow)return;let d;try{d=JSON.parse(e.data);}catch(_){return;}
 const st=d&&d.info&&typeof d.info==='object'?d.info.playerState:d&&d.event==='onStateChange'?d.info:undefined;
 if(st===undefined)return;const ended=st===0&&S.playing;setPlaying(st===1||st===3);if(ended)step();});
const ytId=s=>{const m=s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);return m&&m[1];};
// البحث: YouTube Data API (مفتاح مجاني في ytkey.js أو يُدخل في الهاتف)
const apiKey=()=>(typeof YT_KEY==='string'&&YT_KEY)||store('ytkey')||'';
const plain=t=>{const d=document.createElement('textarea');d.innerHTML=t;return d.value;};
async function search(q){S.q=q;S.results=[];const day=new Date().toDateString(),cache=store('qc')||{};
 if(cache[q]&&cache[q].day===day){S.results=cache[q].r;S.msg='';render();return;}
 S.msg='جاري البحث…';render();
 try{const r=await fetch('https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=20&q='+encodeURIComponent(q)+'&key='+encodeURIComponent(apiKey()));
  const j=await r.json();if(S.q!==q)return;
  if(!r.ok){const why=JSON.stringify(j.error||{});S.msg=/quota|rateLimit/i.test(why)?'وصلنا الحد اليومي للبحث، جرّب غدوة':'المفتاح مرفوض، تأكد منه';if(/API_KEY_INVALID|API key not valid/.test(why))store('ytkey','');}
  else{S.results=(j.items||[]).filter(x=>x.id&&x.id.videoId).map(x=>({id:x.id.videoId,t:plain(x.snippet.title),c:plain(x.snippet.channelTitle)}));
   S.msg=S.results.length?'':'ما لقينا والو';const keys=Object.keys(cache);if(keys.length>15)delete cache[keys[0]];cache[q]={day,r:S.results};store('qc',cache);}}
 catch(e){if(S.q!==q)return;S.msg='ماكانش اتصال بالانترنت';}
 render();}
const CHIPS=[['راي','اغاني راي جديدة'],['شعبي','شعبي جزائري'],['قرآن','القران الكريم'],['راب','راب جزائري'],['هادئ','موسيقى هادئة'],['ستيفي','سطايفي جديد']];
function row(v){const x=b('',()=>play(v),'yrow'+(v.id===S.video?' on':'')),i=el('img'),d=el('span'),t=el('b'),c=el('small');
 i.src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';t.textContent=v.t||'فيديو سابق';c.textContent=v.c||'';d.append(t,c);x.append(i,d);return x;}
function ytApp(body){body.classList.add('ytm');
 const head=el('div','ymhead',`<i>▶</i> Music`),form=el('form'),q=el('input');q.type='search';q.enterKeyHint='search';q.placeholder='ابحث عن أغنية أو فنان';q.value=S.q&&!CHIPS.some(c=>c[1]===S.q)?S.q:'';
 const go=()=>{const t=q.value.trim();if(!t)return;const v=ytId(t);q.blur();if(v)play(v);else if(apiKey())search(t);else{S.q=t;S.msg='لازم مفتاح البحث (أسفله)';render();}};
 form.onsubmit=e=>{e.preventDefault();go();};form.append(q,b('🔍',go));
 const chips=el('div','ychips');for(const[n,query]of CHIPS)chips.append(b(n,()=>{if(apiKey())search(query);else{S.msg='لازم مفتاح البحث (أسفله)';render();}},S.q===query?'on':''));
 const space=el('div','ytspace');space.hidden=!S.video;
 const list=el('div','ylist');if(S.msg)list.append(el('p','',S.msg));
 if(!apiKey()){const k=el('input'),save_=b('حفظ المفتاح',()=>{const v=k.value.trim();if(v.length<20)return;store('ytkey',v);S.msg='تم، ابحث الآن';render();},'big');k.placeholder='مفتاح YouTube API';list.append(el('p','','البحث يحتاج مفتاح مجاني من Google Cloud (YouTube Data API v3)'),k,save_);}
 if(S.results.length){list.append(el('h4','','النتائج'));S.results.forEach(v=>list.append(row(v)));}
 const h=hist();if(h.length){list.append(el('h4','','سمعتهم مؤخرا'));h.forEach(v=>list.append(row(v)));}
 body.append(head,form,chips,space,list);
 if(S.video){const mp=el('div','mini'),t=el('span');t.textContent=S.item.t||'الفيديو الحالي';mp.append(b(S.playing?'⏸':'▶',toggle,'mpp'),t,b('⏭',step),b('✕',()=>{yt.innerHTML='';S.video=null;S.playing=false;render();}));body.append(mp);}}
const APPS=[['cam','📷','الكاميرا'],['feed','🖼️','لقطة'],['yt','🎵','موسيقى'],['link','🚗','ربط السيارة'],['wall','🎨','الخلفية'],['mount','📎','علّق الهاتف']];
function render(){scrn.innerHTML='';const top=el('div','phtop'),body=el('div','phbody');
 top.append(b(S.app==='home'?'✕':'‹',()=>{if(S.app==='home')close();else{S.app='home';render();}}),el('span','',S.app==='home'?'هاتفي':APPS.find(a=>a[0]===S.app)[2]));scrn.append(top,body);
 const bg=WALLS[typeof S.wall==='number'?S.wall:0];ph.style.background=S.app==='yt'?'#07070a':S.app==='home'?(typeof S.wall==='string'?`center/cover url(${S.wall})`:`linear-gradient(160deg,${bg[0]},${bg[1]})`):'#10151f';
 if(S.app==='home'){const g=el('div','grid');for(const[id,ic,name]of APPS)g.appendChild(b(`<i>${ic}</i>${name}`,()=>{if(id==='mount'){S.state='mounted';S.app=S.video?'yt':'home';render();return;}S.app=id;render();}));body.appendChild(g);}
 if(S.app==='cam')body.append(el('p','','صوّر ما تراه أمامك الآن'),b('⚪ التقط صورة',()=>{S.snap=true;},'big'),el('p','',S.photos.length+' صورة محفوظة'));
 if(S.app==='feed'){if(!S.photos.length)body.appendChild(el('p','','لا توجد صور بعد. استعمل الكاميرا.'));
  S.photos.forEach((p,n)=>{const c=el('div','post'),i=el('img');i.src=p.d;const like=b((p.l?'❤️':'🤍')+' أعجبني',()=>{p.l=!p.l;store('photos',S.photos);render();});
   c.append(el('b','','تخياط_تايم'),i,like,b('خلفية',()=>{S.wall=p.d;store('wall',p.d);loadWall();toast('تم تغيير الخلفية');}),b('🗑️',()=>{S.photos.splice(n,1);store('photos',S.photos);render();}));body.appendChild(c);});}
 if(S.app==='wall'){const g=el('div','grid');WALLS.forEach((w,n)=>{const x=b('',()=>{S.wall=n;store('wall',n);loadWall();render();},'sw');x.style.background=`linear-gradient(160deg,${w[0]},${w[1]})`;g.appendChild(x);});body.append(el('p','','خلفية الهاتف وشاشة السيارة'),g);}
 if(S.app==='link'){const name=(CARS.find(c=>c.id===save.car)||{}).name||'';
  if(S.paired)body.append(el('p','','✅ الهاتف مربوط بسيارتك: '+name),el('p','','عند إغلاق الهاتف يظهر الفيديو على شاشة السيارة (في الكاميرا الداخلية).'),b('إلغاء الربط',()=>{S.paired=false;store('paired',false);render();}));
  else{const st=el('p','','');body.append(b('ابحث عن سيارتي',()=>{st.textContent='جاري البحث…';setTimeout(()=>{st.textContent='وجدنا: '+name;body.appendChild(b('اقتران',()=>{S.paired=true;store('paired',true);render();},'big'));},900);},'big'),st);}}
 if(S.app==='yt')ytApp(body);}
function open(){S.state='hand';render();}
function close(){S.state='off';}
on(btn,()=>S.state==='hand'?close():open());
on(ph,()=>{if(S.state==='mounted')open();});
// التحكم في الصوت: اضغط على شاشة السيارة
function showVol(){vol.innerHTML='';const r=el('input');r.type='range';r.min=0;r.max=1;r.step=.05;r.value=save.set.music;r.oninput=()=>setVolume(+r.value);
 vol.append(el('b','','🔊 الصوت'),r,b('إيقاف / تشغيل',()=>{toggle();}),b('✕',()=>vol.hidden=true));vol.hidden=false;}
addEventListener('pointerdown',e=>{if(!game.on||game.cam!==4||!(e.target===cv||e.target===h2d||e.target.id==='hud'))return;const r=CAB.tablet();
 if(r&&e.clientX>r.x&&e.clientX<r.x+r.w&&e.clientY>r.y&&e.clientY<r.y+r.h)showVol();});
// لصق الإطار على أربع زوايا بتحويل منظوري (tl,tr,br,bl)
function fit(q,W,H){const[p0,p1,p2,p3]=q,dx1=p1.x-p2.x,dx2=p3.x-p2.x,sx=p0.x-p1.x+p2.x-p3.x,dy1=p1.y-p2.y,dy2=p3.y-p2.y,sy=p0.y-p1.y+p2.y-p3.y,det=dx1*dy2-dx2*dy1||1e-9,
 g=(sx*dy2-dx2*sy)/det,h=(dx1*sy-sx*dy1)/det,a=p1.x-p0.x+g*p1.x,b=p3.x-p0.x+h*p3.x,d=p1.y-p0.y+g*p1.y,e=p3.y-p0.y+h*p3.y;
 yt.style.width=W+'px';yt.style.height=H+'px';yt.style.transform=`matrix3d(${a/W},${d/W},0,${g/W},${b/H},${e/H},0,${h/H},0,0,1,0,${p0.x},${p0.y},0,1)`;}
const rect=(x,y,w,h)=>[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
function sync(){const live=game.on&&!game.paused&&screen==='race';
 const show=live&&S.state!=='off';ph.hidden=!show;ph.classList.toggle('mounted',S.state==='mounted');
 if(show&&S.state==='mounted'){const v=game.cam===4&&CAB.vent();ph.style.left=(v?v.x:innerWidth*.56)+'px';ph.style.top=(v?v.y:innerHeight*.56)+'px';}else ph.style.left=ph.style.top='';
 // مكان الفيديو: داخل الهاتف، أو على شاشة السيارة، أو نافذة صغيرة
 let mode='none';if(S.video&&live){const car=game.cam===4&&S.paired&&CAB.tablet(),space=show&&S.app==='yt'&&(S.state==='hand'||!car)&&scrn.querySelector('.ytspace');
  if(space){const r=space.getBoundingClientRect();fit(rect(r.left,r.top,r.width,r.height),480,270);mode='phone';}
  else if(car){fit(car.quad,480,255);mode='car';}else{fit(rect(innerWidth*.5-100,innerHeight*.17,200,113),480,270);mode='mini';}}
 yt.hidden=!S.video;yt.style.opacity=mode==='none'?0:1;
 // على شاشة السيارة: بعد ما يبدا الفيديو نحطوه خلف اللوحة ونفتحو له الشاشة (المقود واليدين يبقاو قدّامو)
 S.hole=mode==='car'&&S.started;yt.style.zIndex=mode==='phone'?15:S.hole?-1:11;
 // اللمس على المشغل: في الهاتف دائما، وفي الباقي فقط قبل ما يبدأ (الآيفون يطلب لمسة)
 yt.style.pointerEvents=mode==='phone'&&S.state==='hand'||(mode!=='none'&&!S.playing&&!S.paused)?'auto':'none';}
function tick(){requestAnimationFrame(tick); // أولا: إذا لم يتحمل main.js بعد أو وقع خطأ، الحلقة لا تتوقف
 if(typeof game==='undefined')return;btn.hidden=!(game.on&&!game.paused&&screen==='race');
 if(!game.on){if(S.video){yt.innerHTML='';S.video=null;S.playing=false;}S.state='off';vol.hidden=true;}
 sync();}
requestAnimationFrame(tick);
// تُستدعى بعد رسم الإطار مباشرة
function capture(){sync();if(!S.snap)return;S.snap=false;const c=document.createElement('canvas');c.width=480;c.height=Math.round(480*cv.height/cv.width);c.getContext('2d').drawImage(cv,0,0,c.width,c.height);
 S.photos.unshift({d:c.toDataURL('image/jpeg',.7),l:false});S.photos.length=Math.min(S.photos.length,8);store('photos',S.photos);toast('📸 تم حفظ الصورة');render();}
// رسم خلفية شاشة السيارة
function wallpaper(g,w,h){if(wallImg&&wallImg.complete&&wallImg.width){g.drawImage(wallImg,0,0,w,h);g.fillStyle='#0006';g.fillRect(0,0,w,h);return;}
 const c=WALLS[typeof S.wall==='number'?S.wall:0],gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);}
return{capture,wallpaper,S};
})();
