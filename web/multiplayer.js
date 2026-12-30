/* T5YAT TIME online multiplayer. PeerJS provides WebRTC signalling; game data is peer-to-peer. */
(()=>{'use strict';
const $=s=>document.querySelector(s), api=()=>window.T5YAT_MP_API;
let peer=null,host=false,code='',nickname='',password='',conns=new Map(),players=new Map(),hostConn=null,connected=false,roomConfig=null,peerReady=null,lastCode='',hostName='';
let statusText='جاهز للاتصال بالإنترنت',statusKind='info',tick=0,scriptPromise=null;
const cleanName=s=>String(s||'').trim().replace(/\s+/g,' ');
const validName=s=>s.length>=2&&s.length<=16;
const safeCode=s=>String(s||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
function setStatus(s,k='info'){statusText=s;statusKind=k;const el=$('#t5mp-status');if(el){el.textContent=s;el.dataset.kind=k;}}
function support(){if(!navigator.onLine)return'لا يوجد اتصال بالإنترنت. فعّل Wi‑Fi أو بيانات الهاتف.';if(!window.isSecureContext)return'اللعب الجماعي يحتاج HTTPS أو تطبيقاً يستخدم سياقاً آمناً.';if(!window.RTCPeerConnection)return'هذا المتصفح لا يدعم WebRTC.';return'';}
function isWebView(){const ua=navigator.userAgent||'';return!!(window.Capacitor||window.cordova||/wv\)|WebView|; wv/i.test(ua));}
function loadPeer(){if(window.Peer)return Promise.resolve();if(scriptPromise)return scriptPromise;scriptPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';s.async=true;s.onload=()=>window.Peer?resolve():reject(new Error('PeerJS لم يتحمّل'));s.onerror=()=>reject(new Error('تعذّر تحميل مكتبة الاتصال. تحقق من الإنترنت أو مانع الإعلانات.'));document.head.appendChild(s);});return scriptPromise;}
function mount(){
 let root=$('#t5mp-overlay');if(root)return root;
 root=document.createElement('div');root.id='t5mp-overlay';root.hidden=true;root.innerHTML=`<section class="t5mp-panel" role="dialog" aria-modal="true" aria-label="اللعب الجماعي">
  <div class="t5mp-head"><h2>🌐 اللعب الجماعي</h2><button type="button" data-mp="close">✕</button></div>
  <div class="t5mp-muted">العبوا مع بعض عبر الإنترنت — حتى 8 لاعبين في الغرفة. لا حاجة إلى حساب أو قاعدة بيانات.</div>
  <div class="t5mp-status" id="t5mp-status"></div>
  <div id="t5mp-content"></div>
 </section>`;
 $('#screen').appendChild(root);root.addEventListener('click',onClick);root.addEventListener('input',onInput);return root;
}
function showHome(){
 const content=$('#t5mp-content');if(!content)return;
 const saved=localStorage.getItem('t5yt_mp_nickname')||'';
 content.innerHTML=`<label class="t5mp-field">اسم اللاعب (2–16 حرفاً)<input id="t5mp-name" maxlength="16" autocomplete="nickname" placeholder="اكتب اسمك" value="${escapeHtml(saved)}"></label>
 <label class="t5mp-check"><input id="t5mp-private" type="checkbox"> غرفة خاصة بكلمة مرور</label>
 <label class="t5mp-field" id="t5mp-pass-wrap" hidden>كلمة المرور<input id="t5mp-pass" type="password" maxlength="32" placeholder="4 أحرف على الأقل"></label>
 <div class="t5mp-actions"><button class="t5mp-primary" data-mp="create">إنشاء غرفة</button></div>
 <div class="t5mp-field"><label for="t5mp-code">رمز الغرفة</label><input id="t5mp-code" maxlength="6" placeholder="مثال: A7K2Q9" autocomplete="off"></div>
 <label class="t5mp-field" id="t5mp-joinpass-wrap">كلمة مرور الغرفة (إذا كانت الغرفة خاصة)<input id="t5mp-joinpass" type="password" maxlength="32"></label>
 <div class="t5mp-actions"><button data-mp="join">انضم إلى غرفة</button></div>
 <p class="t5mp-muted">معلومة: الاتصال يحتاج إنترنت وWebRTC. في بعض شبكات الهاتف أو الراوتر قد يمنع NAT الاتصال المباشر.</p>`;
 const privateBox=$('#t5mp-private');privateBox?.addEventListener('change',()=>{$('#t5mp-pass-wrap').hidden=!privateBox.checked;});
 const codeInput=$('#t5mp-code');codeInput?.addEventListener('input',()=>{codeInput.value=safeCode(codeInput.value);});
 $('#t5mp-status').textContent=support()||statusText;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function currentName(){const n=cleanName($('#t5mp-name')?.value);if(!validName(n)){setStatus('اكتب اسماً من 2 إلى 16 حرفاً.','error');return'';}nickname=n;localStorage.setItem('t5yt_mp_nickname',n);return n;}
function open(){mount().hidden=false;showHome();setStatus(support()||'اختر إنشاء غرفة أو الانضمام إلى غرفة.');}
function closeUI(){const el=$('#t5mp-overlay');if(el)el.hidden=true;}
function cleanup(msg='تم الخروج من الغرفة.'){try{for(const c of conns.values())c.close();}catch{}conns.clear();players.clear();hostConn=null;connected=false;host=false;code='';roomConfig=null;hostName='';if(peer){try{peer.destroy();}catch{}peer=null;}if(api())api().remotes=[];setStatus(msg);}
function renderLobby(){
 const content=$('#t5mp-content');if(!content)return;
 const list=host?[{id:peer?.id||'',name:nickname,host:true},...Array.from(players.values())]:[{id:peer?.id||'',name:nickname},...Array.from(players.values())];
 const tracks=api()?.getTracks?.()||[],cfg=roomConfig||api()?.getRaceConfig?.()||{};
 content.innerHTML=`<div class="t5mp-status">${host?'أنت مستضيف الغرفة':'أنت لاعب في الغرفة'} · ${connected?'متصل':'بانتظار الاتصال'}</div>
 <div class="t5mp-code">${escapeHtml(code)}</div>
 <div class="t5mp-actions"><button data-mp="copy">نسخ رمز الغرفة</button><button data-mp="rename">تغيير الاسم</button><button data-mp="leave">مغادرة الغرفة</button></div>
 <h3>اللاعبون (${list.length}/8)</h3><div class="t5mp-list">${list.map(p=>`<div class="t5mp-player"><span>${escapeHtml(p.name||'لاعب')} ${p.host?'👑':''}</span><span>${p.host?'المضيف':'متصل'}</span></div>`).join('')}</div>
 ${host?`<div class="t5mp-field"><label>المسار / الخريطة (المضيف فقط)</label><select id="t5mp-track">${tracks.map(t=>`<option value="${escapeHtml(t.id)}" ${t.id===cfg.track?'selected':''}>${escapeHtml(t.name)}</option>`).join('')}</select></div>
 <div class="t5mp-field"><label>وقت السباق</label><select id="t5mp-time"><option value="0" ${cfg.time===0?'selected':''}>صباح</option><option value="1" ${cfg.time===1?'selected':''}>غروب</option><option value="2" ${cfg.time===2?'selected':''}>ليل</option></select></div>
 <div class="t5mp-field"><label>الطقس</label><select id="t5mp-weather"><option value="0" ${cfg.weather===0?'selected':''}>مشمس</option><option value="1" ${cfg.weather===1?'selected':''}>غائم</option><option value="2" ${cfg.weather===2?'selected':''}>ممطر</option></select></div>
 <div class="t5mp-actions"><button class="t5mp-primary" data-mp="sync-config">تأكيد إعدادات السباق</button></div>`: `<div class="t5mp-status">المضيف هو الذي يختار المسار والوقت والطقس. ستُطبّق الإعدادات تلقائياً عند وصولها.</div>`}
 <div class="t5mp-actions"><button class="t5mp-primary" data-mp="back-game">العودة إلى اللعبة</button></div>
 <p class="t5mp-muted">ابدأوا السباق على نفس المسار بعد العودة. مزامنة السيارات تعمل أثناء السباق.</p>`;
 $('#t5mp-status').textContent=statusText;
}
function makePeer(id){return new Promise((resolve,reject)=>{let p;try{p=new window.Peer(id,{debug:0});}catch(e){reject(e);return;}const timer=setTimeout(()=>reject(new Error('انتهت مهلة الاتصال بخادم الغرف.')),12000);p.on('open',()=>{clearTimeout(timer);peer=p;resolve(p);});p.on('error',e=>{clearTimeout(timer);reject(e);});p.on('disconnected',()=>setStatus('انقطع الاتصال بخادم الإشارات.','error'));p.on('close',()=>{if(peer===p)peer=null;});});}
function makeCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let out='';for(let i=0;i<6;i++)out+=chars[Math.floor(Math.random()*chars.length)];return out;}
function send(c,data){try{if(c&&c.open)c.send(data);}catch{}}
function broadcast(data){for(const c of conns.values())if(c.accepted)send(c,data);}
function addHostConnection(c){
 c.accepted=false;c.on('data',data=>{
  if(!data||typeof data!=='object')return;
  if(!c.accepted){
   if(data.type!=='hello')return;
   const name=cleanName(data.name||'');if(!validName(name)||data.password!==password||conns.size>=7){send(c,{type:'reject',reason:conns.size>=7?'الغرفة ممتلئة.':'الاسم أو كلمة المرور غير صحيحة.'});c.close();return;}
   c.accepted=true;c.playerName=name;conns.set(c.peer,c);players.set(c.peer,{id:c.peer,name});send(c,{type:'welcome',code,config:roomConfig,hostName:nickname,players:Array.from(players.values())});broadcast({type:'players',players:Array.from(players.values())});renderLobby();return;
  }
  if(data.type==='state'&&data.state){const s=data.state;if(Number.isFinite(s.x)&&Number.isFinite(s.z))players.set(c.peer,{id:c.peer,name:c.playerName,state:s});}
  if(data.type==='rename'){const name=cleanName(data.name||'');if(validName(name)){c.playerName=name;players.set(c.peer,{id:c.peer,name});broadcast({type:'players',players:Array.from(players.values())});renderLobby();}}
  if(data.type==='leave'){removeConnection(c.peer);}
 });
 c.on('close',()=>removeConnection(c.peer));c.on('error',()=>removeConnection(c.peer));
}
function removeConnection(id){conns.delete(id);players.delete(id);if(host)broadcast({type:'players',players:Array.from(players.values())});renderLobby();}
async function createRoom(){
 const n=currentName();if(!n)return;const err=support();if(err){setStatus(err,'error');return;}
 password=$('#t5mp-private')?.checked?String($('#t5mp-pass')?.value||''):'';if(password&&password.length<4){setStatus('كلمة المرور يجب أن تكون 4 أحرف على الأقل.','error');return;}
 try{setStatus('جاري تجهيز الاتصال…');await loadPeer();let p,tries=0;while(tries++<5){code=makeCode();try{p=await makePeer('t5yt-'+code.toLowerCase());break;}catch(e){if(tries>=5)throw e;}}
 host=true;connected=true;roomConfig=api()?.getRaceConfig?.()||{track:'arc',time:0,weather:0};p.on('connection',c=>addHostConnection(c));lastCode=code;renderLobby();setStatus('الغرفة جاهزة. أرسل الرمز لأصدقائك.','success');
 }catch(e){cleanup('');setStatus(e.message||'تعذّر إنشاء الغرفة.','error');showHome();}
}
async function joinRoom(){
 const n=currentName();if(!n)return;const err=support();if(err){setStatus(err,'error');return;}
 code=safeCode($('#t5mp-code')?.value);if(code.length!==6){setStatus('أدخل رمزاً صحيحاً من 6 أحرف.','error');return;}
 password=String($('#t5mp-joinpass')?.value||'');lastCode=code;
 try{setStatus('جاري الاتصال بالغرفة…');await loadPeer();await makePeer();const c=peer.connect('t5yt-'+code.toLowerCase(),{reliable:true,serialization:'json'});hostConn=c;
  c.on('open',()=>send(c,{type:'hello',name:nickname,password}));c.on('data',data=>{
   if(data?.type==='reject'){setStatus(data.reason||'تم رفض الدخول.','error');c.close();return;}
   if(data?.type==='welcome'){connected=true;roomConfig=data.config;api()?.setRaceConfig?.(roomConfig);hostName=cleanName(data.hostName||'المضيف');players=new Map((data.players||[]).filter(p=>p.id!==peer?.id).map(p=>[p.id,p]));players.set('host',{id:'host',name:hostName,host:true});renderLobby();setStatus('اتصلت بالغرفة بنجاح.','success');}
   if(data?.type==='players'){players=new Map((data.players||[]).filter(p=>p.id!==peer?.id).map(p=>[p.id,p]));players.set('host',{id:'host',name:hostName||'المضيف',host:true});renderLobby();}
   if(data?.type==='host-name'){hostName=cleanName(data.name||'المضيف');players.set('host',{id:'host',name:hostName,host:true});renderLobby();}
   if(data?.type==='config'){roomConfig=data.config;api()?.setRaceConfig?.(roomConfig);renderLobby();setStatus('المضيف حدّث إعدادات السباق.','success');}
   if(data?.type==='snapshot'){const all=data.players||[];api().remotes=all.filter(p=>p.id!==peer?.id&&p.state).map(p=>({...p.state,name:p.name}));}
   if(data?.type==='room-closed'){cleanup('المضيف أغلق الغرفة.');showHome();}
  });
  c.on('close',()=>{if(connected){connected=false;api().remotes=[];setStatus('انقطع الاتصال بالمضيف. يمكنك إعادة الانضمام باستعمال الرمز.','error');renderLobby();}});
  c.on('error',e=>setStatus('فشل الاتصال: '+(e.message||'خطأ شبكة'),'error'));
 }catch(e){cleanup('');setStatus(e.message||'تعذّر الانضمام.','error');showHome();}
}
function renamePlayer(){const value=prompt('اكتب اسم اللاعب الجديد (2–16 حرفاً):',nickname);if(value===null)return;const name=cleanName(value);if(!validName(name)){setStatus('الاسم يجب أن يكون من 2 إلى 16 حرفاً.','error');return;}nickname=name;localStorage.setItem('t5yt_mp_nickname',name);if(host){broadcast({type:'host-name',name});}else send(hostConn,{type:'rename',name});renderLobby();setStatus('تم تغيير اسم اللاعب.','success');}
function syncConfig(){
 if(!host)return;const config={track:$('#t5mp-track')?.value,time:+($('#t5mp-time')?.value||0),weather:+($('#t5mp-weather')?.value||0)};
 if(!api()?.setRaceConfig?.(config)){setStatus('المسار المختار غير صالح.','error');return;}roomConfig=config;broadcast({type:'config',config});setStatus('تمت مزامنة المسار والوقت والطقس مع اللاعبين.','success');renderLobby();
}
function onClick(e){
 const b=e.target.closest('[data-mp]');if(!b)return;const action=b.dataset.mp;
 if(action==='close'){closeUI();return;}
 if(action==='create'){createRoom();return;}
 if(action==='join'){joinRoom();return;}
 if(action==='copy'){navigator.clipboard?.writeText(code).then(()=>setStatus('تم نسخ رمز الغرفة.','success')).catch(()=>setStatus('انسخ الرمز الظاهر يدوياً.'));return;}
 if(action==='rename'){renamePlayer();return;}
 if(action==='sync-config'){syncConfig();return;}
 if(action==='leave'){if(host)broadcast({type:'room-closed'});else send(hostConn,{type:'leave'});cleanup();showHome();return;}
 if(action==='back-game'){closeUI();return;}
}
function onInput(e){if(e.target.id==='t5mp-code')e.target.value=safeCode(e.target.value);}
function ensureButton(){
 const menu=$('#screen .menu');if(!menu||$('#t5mp-open'))return;
 const b=document.createElement('button');b.id='t5mp-open';b.type='button';b.textContent='🌐 اللعب الجماعي / MULTIPLAYER';b.addEventListener('click',open);menu.appendChild(b);mount();
}
function tickNetwork(){
 if(!connected||!peer)return;
 const state=api()?.snapshot?.();if(!state)return;
 if(host){players.set(peer.id,{id:peer.id,name:nickname,host:true,state});broadcast({type:'snapshot',players:Array.from(players.values())});}
 else send(hostConn,{type:'state',state});
}
function loop(){if(connected)tickNetwork();setTimeout(loop,100);}
function onlineHandler(){if(!navigator.onLine)setStatus('انقطع الإنترنت. حاول إعادة الاتصال.','error');}
function init(){
 mount();const obs=new MutationObserver(ensureButton);obs.observe($('#screen'),{childList:true,subtree:true});ensureButton();
 window.addEventListener('online',onlineHandler);window.addEventListener('offline',onlineHandler);window.addEventListener('beforeunload',()=>{if(host)broadcast({type:'room-closed'});});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#t5mp-overlay').hidden)closeUI();});
 if(isWebView())console.info('[T5YAT MP] Running inside an app WebView; secure-context and network access are required.');
 loop();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();