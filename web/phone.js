'use strict';
// ===== هاتف اللاعب: كاميرا، لقطة (صور)، ربط السيارة، يوتيوب، التعليق على المكيف، وشاشة الطابلو =====
const PHONE=(()=>{
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('t5p_'+k));localStorage.setItem('t5p_'+k,JSON.stringify(v));}catch(e){}return null;};
const S={state:'off',app:'home',paired:!!store('paired'),photos:store('photos')||[],wall:store('wall')||0,video:null,title:'',snap:false};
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
function ytCmd(func,args){const f=yt.firstChild;if(f)f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:args||[]}),'*');}
function play(id,title){S.video=id;S.title=title||'يوتيوب';yt.innerHTML='';const f=el('iframe');f.allow='autoplay; encrypted-media';f.referrerPolicy='strict-origin-when-cross-origin';
 f.src=`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&enablejsapi=1`;f.onload=()=>setTimeout(()=>ytCmd('setVolume',[Math.round(save.set.music*100)]),900);yt.appendChild(f);render();}
const ytId=s=>{const m=s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)||s.trim().match(/^([\w-]{11})$/);return m&&m[1];};
async function search(q,list){const key=store('ytkey');if(!key){list.textContent='البحث يحتاج مفتاح YouTube. ألصق رابط الفيديو، أو أضف المفتاح في الأسفل.';return;}
 list.textContent='جاري البحث…';
 try{const r=await(await fetch('https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=8&q='+encodeURIComponent(q)+'&key='+encodeURIComponent(key))).json();
  list.textContent='';if(!r.items){list.textContent='المفتاح غير صالح أو انتهت الحصة';return;}
  for(const it of r.items){const x=b('',()=>play(it.id.videoId,it.snippet.title),'yres'),i=el('img'),s=el('span');i.src=it.snippet.thumbnails.default.url;s.textContent=it.snippet.title;x.append(i,s);list.appendChild(x);}}
 catch(e){list.textContent='لا يوجد اتصال بالإنترنت';}}
const APPS=[['cam','📷','الكاميرا'],['feed','🖼️','لقطة'],['yt','▶️','يوتيوب'],['link','🚗','ربط السيارة'],['wall','🎨','الخلفية'],['mount','📎','علّق الهاتف']];
function render(){scrn.innerHTML='';const top=el('div','phtop'),body=el('div','phbody');
 top.append(b(S.app==='home'?'✕':'‹',()=>{if(S.app==='home')close();else{S.app='home';render();}}),el('span','',S.app==='home'?'هاتفي':APPS.find(a=>a[0]===S.app)[2]));scrn.append(top,body);
 const bg=WALLS[typeof S.wall==='number'?S.wall:0];ph.style.background=S.app==='home'?(typeof S.wall==='string'?`center/cover url(${S.wall})`:`linear-gradient(160deg,${bg[0]},${bg[1]})`):'#10151f';
 if(S.app==='home'){const g=el('div','grid');for(const[id,ic,name]of APPS)g.appendChild(b(`<i>${ic}</i>${name}`,()=>{if(id==='mount'){S.state='mounted';S.app=S.video?'yt':'home';render();return;}S.app=id;render();}));body.appendChild(g);}
 if(S.app==='cam')body.append(el('p','','صوّر ما تراه أمامك الآن'),b('⚪ التقط صورة',()=>{S.snap=true;},'big'),el('p','',S.photos.length+' صورة محفوظة'));
 if(S.app==='feed'){if(!S.photos.length)body.appendChild(el('p','','لا توجد صور بعد. استعمل الكاميرا.'));
  S.photos.forEach((p,n)=>{const c=el('div','post'),i=el('img');i.src=p.d;const like=b((p.l?'❤️':'🤍')+' أعجبني',()=>{p.l=!p.l;store('photos',S.photos);render();});
   c.append(el('b','','تخياط_تايم'),i,like,b('خلفية',()=>{S.wall=p.d;store('wall',p.d);loadWall();toast('تم تغيير الخلفية');}),b('🗑️',()=>{S.photos.splice(n,1);store('photos',S.photos);render();}));body.appendChild(c);});}
 if(S.app==='wall'){const g=el('div','grid');WALLS.forEach((w,n)=>{const x=b('',()=>{S.wall=n;store('wall',n);loadWall();render();},'sw');x.style.background=`linear-gradient(160deg,${w[0]},${w[1]})`;g.appendChild(x);});body.append(el('p','','خلفية الهاتف وشاشة السيارة'),g);}
 if(S.app==='link'){const name=(CARS.find(c=>c.id===save.car)||{}).name||'';
  if(S.paired)body.append(el('p','','✅ الهاتف مربوط بسيارتك: '+name),el('p','','عند إغلاق الهاتف يظهر الفيديو على شاشة السيارة (في الكاميرا الداخلية).'),b('إلغاء الربط',()=>{S.paired=false;store('paired',false);render();}));
  else{const st=el('p','','');body.append(b('ابحث عن سيارتي',()=>{st.textContent='جاري البحث…';setTimeout(()=>{st.textContent='وجدنا: '+name;body.appendChild(b('اقتران',()=>{S.paired=true;store('paired',true);render();},'big'));},900);},'big'),st);}}
 if(S.app==='yt'){const space=el('div','ytspace'),q=el('input'),list=el('div'),k=el('input');q.placeholder='ابحث أو ألصق رابط يوتيوب';k.placeholder='مفتاح YouTube (مرة واحدة)';k.type='password';
  const go=()=>{const v=ytId(q.value);if(v)play(v);else if(q.value.trim())search(q.value,list);};q.addEventListener('keydown',e=>{if(e.key==='Enter')go();});
  body.append(space,q,b('تشغيل / بحث',go,'big'),list);if(!store('ytkey'))body.append(k,b('حفظ المفتاح',()=>{if(k.value.trim()){store('ytkey',k.value.trim());render();}}));}}
function open(){S.state='hand';render();}
function close(){S.state='off';}
on(btn,()=>S.state==='hand'?close():open());
on(ph,()=>{if(S.state==='mounted')open();});
// التحكم في الصوت: اضغط على شاشة السيارة
function showVol(){vol.innerHTML='';const r=el('input');r.type='range';r.min=0;r.max=1;r.step=.05;r.value=save.set.music;r.oninput=()=>setVolume(+r.value);
 vol.append(el('b','','🔊 الصوت'),r,b('إيقاف / تشغيل',()=>{S.paused=!S.paused;ytCmd(S.paused?'pauseVideo':'playVideo');}),b('✕',()=>vol.hidden=true));vol.hidden=false;}
addEventListener('pointerdown',e=>{if(!game.on||game.cam!==4||!(e.target===cv||e.target===h2d||e.target.id==='hud'))return;const r=CAB.tablet();
 if(r&&e.clientX>r.x&&e.clientX<r.x+r.w&&e.clientY>r.y&&e.clientY<r.y+r.h)showVol();});
const place=(e,x,y,w,h)=>{e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h+'px';};
let last='';
function tick(){const live=game.on&&!game.paused&&screen==='race';btn.hidden=!live;
 if(!game.on){if(S.video){yt.innerHTML='';S.video=null;}S.state='off';vol.hidden=true;}
 const show=live&&S.state!=='off';ph.hidden=!show;ph.classList.toggle('mounted',S.state==='mounted');
 if(show&&S.state==='mounted'){const v=game.cam===4&&CAB.vent();ph.style.left=(v?v.x:innerWidth*.56)+'px';ph.style.top=(v?v.y:innerHeight*.56)+'px';}else ph.style.left=ph.style.top='';
 // مكان الفيديو: داخل الهاتف، أو على شاشة السيارة، أو نافذة صغيرة
 let mode='none';const space=show&&S.app==='yt'&&S.state==='hand'&&scrn.querySelector('.ytspace');
 if(S.video&&live){const t=game.cam===4&&S.paired&&CAB.tablet();
  if(space){const r=space.getBoundingClientRect();place(yt,r.left,r.top,r.width,r.height);mode='phone';}
  else if(t){place(yt,t.x,t.y,t.w,t.h);mode='car';}else{place(yt,innerWidth*.5-100,innerHeight*.17,200,113);mode='mini';}}
 yt.hidden=!S.video;yt.style.opacity=mode==='none'?0:1;yt.style.pointerEvents=mode==='phone'?'auto':'none';
 requestAnimationFrame(tick);}
requestAnimationFrame(tick);
// تُستدعى بعد رسم الإطار مباشرة
function capture(){if(!S.snap)return;S.snap=false;const c=document.createElement('canvas');c.width=480;c.height=Math.round(480*cv.height/cv.width);c.getContext('2d').drawImage(cv,0,0,c.width,c.height);
 S.photos.unshift({d:c.toDataURL('image/jpeg',.7),l:false});S.photos.length=Math.min(S.photos.length,8);store('photos',S.photos);toast('📸 تم حفظ الصورة');render();}
// رسم خلفية شاشة السيارة
function wallpaper(g,w,h){if(wallImg&&wallImg.complete&&wallImg.width){g.drawImage(wallImg,0,0,w,h);g.fillStyle='#0006';g.fillRect(0,0,w,h);return;}
 const c=WALLS[typeof S.wall==='number'?S.wall:0],gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);}
return{capture,wallpaper,S};
})();
