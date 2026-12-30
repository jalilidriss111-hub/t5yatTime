/* T5YAT TIME multiplayer */
(()=>{'use strict';
const $=s=>document.querySelector(s),api=()=>window.T5YAT_MP_API;
let peer=null,host=false,code='',nickname='',password='',conns=new Map(),players=new Map(),hostConn=null,connected=false,roomConfig=null,lastCode='',hostName='',scriptPromise=null,startTimer=null;
const cleanName=s=>String(s||'').trim().replace(/\s+/g,' '),validName=s=>s.length>=2&&s.length<=16;
const safeCode=s=>String(s||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
let statusText='';
function setStatus(s,k='info'){statusText=s;const el=$('#t5mp-status');if(el){el.textContent=s;el.dataset.kind=k;}}
function support(){if(!navigator.onLine)return'تحقق من اتصال الإنترنت.';if(!window.isSecureContext)return'اللعب الجماعي متاح عبر HTTPS أو التطبيق.';if(!window.RTCPeerConnection)return'هذا الجهاز لا يدعم اللعب الجماعي.';return'';}
function loadPeer(){if(window.Peer)return Promise.resolve();if(scriptPromise)return scriptPromise;scriptPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';s.async=true;s.onload=()=>window.Peer?resolve():reject(new Error('تعذّر تحميل خدمة الغرف.'));s.onerror=()=>reject(new Error('تعذّر تحميل خدمة الغرف.'));document.head.appendChild(s);});return scriptPromise;}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function mount(){let root=$('#t5mp-overlay');if(root)return root;root=document.createElement('div');root.id='t5mp-overlay';root.hidden=true;root.innerHTML=`<section class="t5mp-panel" role="dialog" aria-modal="true" aria-label="اللعب الجماعي">
 <div class="t5mp-head"><h2>اللعب الجماعي</h2><button type="button" data-mp="close" aria-label="إغلاق">✕</button></div>
 <div class="t5mp-status" id="t5mp-status"></div><div id="t5mp-content"></div>
 </section>`;$('#screen').appendChild(root);root.addEventListener('click',onClick);root.addEventListener('input',onInput);return root;}
function showHome(){const content=$('#t5mp-content');if(!content)return;const saved=localStorage.getItem('t5yt_mp_nickname')||'';
 content.innerHTML=`<label class="t5mp-field">اسم اللاعب<input id="t5mp-name" type="text" maxlength="16" autocomplete="nickname" autocapitalize="off" spellcheck="false" dir="auto" placeholder="اكتب اسمك" value="${escapeHtml(saved)}"></label>
 <div class="t5mp-actions"><button class="t5mp-primary" data-mp="create">إنشاء غرفة جديدة</button><button data-mp="join-panel">الانضمام إلى غرفة</button></div>
 <div id="t5mp-join-panel" hidden><label class="t5mp-field">رمز الغرفة<input id="t5mp-code" type="text" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" dir="ltr" placeholder="XXXXXX"></label>
 <label class="t5mp-field">كلمة المرور (إذا كانت الغرفة خاصة)<input id="t5mp-joinpass" type="password" maxlength="32" autocomplete="off"></label>
 <div class="t5mp-actions"><button class="t5mp-primary" data-mp="join">انضم الآن</button></div></div>
 <label class="t5mp-check"><input id="t5mp-private" type="checkbox"> غرفة خاصة بكلمة مرور</label>
 <label class="t5mp-field" id="t5mp-pass-wrap" hidden>كلمة مرور الغرفة<input id="t5mp-pass" type="password" maxlength="32" autocomplete="new-password" placeholder="4 أحرف على الأقل"></label>`;
 $('#t5mp-private')?.addEventListener('change',e=>{$('#t5mp-pass-wrap').hidden=!e.target.checked;});
}
function currentName(){const n=cleanName($('#t5mp-name')?.value);if(!validName(n)){setStatus('اكتب اسماً من حرفين إلى 16 حرفاً.','error');$('#t5mp-name')?.focus();return'';}nickname=n;localStorage.setItem('t5yt_mp_nickname',n);return n;}
function open(){mount().hidden=false;showHome();setStatus(support()||'اختر إنشاء غرفة أو الانضمام إلى غرفة.');}
function closeUI(){const el=$('#t5mp-overlay');if(el)el.hidden=true;}
function cleanup(msg='تم الخروج من الغرفة.'){if(startTimer)clearTimeout(startTimer);startTimer=null;for(const c of conns.values())try{c.close();}catch{}conns.clear();players.clear();try{hostConn?.close();}catch{}hostConn=null;connected=false;host=false;code='';roomConfig=null;hostName='';if(peer){try{peer.destroy();}catch{}peer=null;}if(api()){api().remotes=[];api().isClient=false;}setStatus(msg);}
function renderLobby(){const content=$('#t5mp-content');if(!content)return;const others=Array.from(players.values()).filter(p=>!p.host&&p.id!==peer?.id);const list=host?[{name:nickname,host:true},...others]:[{name:nickname},{name:hostName||'المضيف',host:true},...others];const tracks=api()?.getTracks?.()||[],cfg=roomConfig||api()?.getRaceConfig?.()||{};
 content.innerHTML=`<div class="t5mp-code">${escapeHtml(code)}</div>
 <div class="t5mp-actions"><button data-mp="copy">نسخ الرمز</button><button data-mp="rename">تغيير الاسم</button><button data-mp="leave">مغادرة الغرفة</button></div>
 <h3>اللاعبون ${list.length}/8</h3><div class="t5mp-list">${list.map(p=>`<div class="t5mp-player"><span>${escapeHtml(p.name||'لاعب')} ${p.host?'👑':''}</span><span>${p.host?'المضيف':'متصل'}</span></div>`).join('')}</div>
 ${host?`<div class="t5mp-field"><label>المسار</label><select id="t5mp-track">${tracks.map(t=>`<option value="${escapeHtml(t.id)}" ${t.id===cfg.track?'selected':''}>${escapeHtml(t.name)}</option>`).join('')}</select></div>
 <div class="t5mp-grid"><label class="t5mp-field">الوقت<select id="t5mp-time"><option value="0" ${cfg.time===0?'selected':''}>صباح</option><option value="1" ${cfg.time===1?'selected':''}>غروب</option><option value="2" ${cfg.time===2?'selected':''}>ليل</option></select></label>
 <label class="t5mp-field">الطقس<select id="t5mp-weather"><option value="0" ${cfg.weather===0?'selected':''}>مشمس</option><option value="1" ${cfg.weather===1?'selected':''}>غائم</option><option value="2" ${cfg.weather===2?'selected':''}>ممطر</option></select></label></div>
 <label class="t5mp-check"><input id="t5mp-traffic" type="checkbox" ${cfg.trafficEnabled!==false?'checked':''}> سيارات الزحمة في الخريطة</label>
 <div class="t5mp-actions"><button class="t5mp-primary" data-mp="start-race">إنشاء الغرفة وبدء اللعب</button></div>`: `<div class="t5mp-status">في انتظار المضيف لبدء اللعب.</div>`}
 `;
 $('#t5mp-status').textContent=statusText;
}
function makePeer(id){return new Promise((resolve,reject)=>{let p,settled=false;try{p=new window.Peer(id,{debug:0});}catch(e){reject(e);return;}const timer=setTimeout(()=>{if(!settled){settled=true;try{p.destroy();}catch{}reject(new Error('انتهت مهلة إنشاء الغرفة.'));}},15000);p.on('open',()=>{if(settled)return;settled=true;clearTimeout(timer);peer=p;resolve(p);});p.on('error',e=>{if(!settled){settled=true;clearTimeout(timer);reject(e);}else setStatus('انقطع اتصال الغرفة.','error');});p.on('disconnected',()=>setStatus('انقطع اتصال الغرفة مؤقتاً.','error'));p.on('close',()=>{if(peer===p)peer=null;});});}
function makeCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let out='';for(let i=0;i<6;i++)out+=chars[Math.floor(Math.random()*chars.length)];return out;}
function send(c,data){try{if(c&&c.open)c.send(data);}catch{}}
function broadcast(data){for(const c of conns.values())if(c.accepted)send(c,data);}
function addHostConnection(c){c.accepted=false;c.on('data',data=>{if(!data||typeof data!=='object')return;
 if(!c.accepted){if(data.type!=='hello')return;const name=cleanName(data.name||'');if(!validName(name)||data.password!==password||conns.size>=7){send(c,{type:'reject',reason:conns.size>=7?'الغرفة ممتلئة.':'الاسم أو كلمة المرور غير صحيحة.'});c.close();return;}
 c.accepted=true;c.playerName=name;conns.set(c.peer,c);players.set(c.peer,{id:c.peer,name});send(c,{type:'welcome',code,config:roomConfig,hostName:nickname,players:Array.from(players.values())});broadcast({type:'players',players:Array.from(players.values())});renderLobby();return;}
 if(data.type==='state'&&data.state&&Number.isFinite(data.state.x)&&Number.isFinite(data.state.z)){players.set(c.peer,{id:c.peer,name:c.playerName,state:{...data.state,x:Number(data.state.x),y:Number(data.state.y)||0,z:Number(data.state.z),psi:Number(data.state.psi)||0,car:data.state.car,speed:Number(data.state.speed)||0}});api()?.remotes&&(api().remotes=Array.from(players.values()).filter(p=>p.id!==peer?.id&&p.state).map(p=>({...p.state,name:p.name,id:p.id})));broadcast({type:'snapshot',players:Array.from(players.values()),traffic:roomConfig?.trafficEnabled===false?[]:api()?.getTrafficSnapshot?.()||[]});}
 if(data.type==='rename'){const name=cleanName(data.name||'');if(validName(name)){c.playerName=name;players.set(c.peer,{id:c.peer,name});broadcast({type:'players',players:Array.from(players.values())});renderLobby();}}
 if(data.type==='leave')removeConnection(c.peer);
 });c.on('close',()=>removeConnection(c.peer));c.on('error',()=>{if(!c.open)removeConnection(c.peer);});} // خطأ في رسالة واحدة لا يطرد اللاعب
function removeConnection(id){conns.delete(id);players.delete(id);if(host)broadcast({type:'players',players:Array.from(players.values())});renderLobby();}
async function createRoom(){const n=currentName();if(!n)return;const err=support();if(err){setStatus(err,'error');return;}password=$('#t5mp-private')?.checked?String($('#t5mp-pass')?.value||''):'';if(password&&password.length<4){setStatus('كلمة المرور يجب أن تكون 4 أحرف على الأقل.','error');return;}
 try{setStatus('جاري إنشاء الغرفة…');await loadPeer();for(let tries=0;tries<8;tries++){code=makeCode();try{await makePeer('t5yt-'+code.toLowerCase());break;}catch(e){if(tries===7)throw e;}}if(!peer)throw new Error('تعذّر إنشاء الغرفة.');host=true;connected=true;roomConfig={...(api()?.getRaceConfig?.()||{}),trafficEnabled:true};peer.on('connection',c=>addHostConnection(c));lastCode=code;renderLobby();setStatus('الغرفة جاهزة. شارك الرمز مع أصدقائك.','success');}
 catch(e){cleanup('');setStatus(e.message||'تعذّر إنشاء الغرفة.','error');showHome();}}
async function joinRoom(){const n=currentName();if(!n)return;const err=support();if(err){setStatus(err,'error');return;}code=safeCode($('#t5mp-code')?.value);if(code.length!==6){setStatus('أدخل رمز الغرفة المكوّن من 6 أحرف.','error');$('#t5mp-code')?.focus();return;}password=String($('#t5mp-joinpass')?.value||'');lastCode=code;
 try{setStatus('جاري الانضمام…');await loadPeer();await makePeer();const c=peer.connect('t5yt-'+code.toLowerCase(),{reliable:true,serialization:'json'});hostConn=c;c.on('open',()=>send(c,{type:'hello',name:nickname,password}));c.on('data',data=>{
 if(data?.type==='reject'){setStatus(data.reason||'تعذّر الانضمام.','error');c.close();return;}
 if(data?.type==='welcome'){connected=true;roomConfig=data.config;api()?.setRaceConfig?.(roomConfig);hostName=cleanName(data.hostName||'المضيف');players=new Map((data.players||[]).filter(p=>p.id!==peer?.id&&p.id!==c.peer).map(p=>[p.id,p]));renderLobby();setStatus('تم الانضمام إلى الغرفة.','success');}
 if(data?.type==='players'){players=new Map((data.players||[]).filter(p=>p.id!==peer?.id).map(p=>[p.id,p]));renderLobby();}
 if(data?.type==='host-name'){hostName=cleanName(data.name||'المضيف');renderLobby();}
 if(data?.type==='config'){roomConfig=data.config;api()?.setRaceConfig?.(roomConfig);renderLobby();}
 if(data?.type==='snapshot'){api().remotes=(data.players||[]).filter(p=>p.id!==peer?.id&&p.state).map(p=>({...p.state,name:p.name,id:p.id}));if(roomConfig?.trafficEnabled!==false)api()?.applyTrafficSnapshot?.(data.traffic||[]);}
 if(data?.type==='start'){roomConfig=data.config;api()?.setRaceConfig?.(roomConfig);scheduleStart({count:data.count||2,slot:data.slot||1,trafficEnabled:!!data.trafficEnabled,client:true,startAt:data.startAt});}
 if(data?.type==='room-closed'){cleanup('أغلق المضيف الغرفة.');showHome();}
 });c.on('close',()=>{if(connected){connected=false;if(api())api().remotes=[];setStatus('انقطع الاتصال بالمضيف.','error');renderLobby();}});c.on('error',e=>setStatus('تعذّر الاتصال: '+(e.message||'خطأ شبكة'),'error'));
 }catch(e){cleanup('');setStatus(e.message||'تعذّر الانضمام.','error');showHome();}}
function renamePlayer(){const value=prompt('الاسم الجديد (2–16 حرفاً):',nickname);if(value===null)return;const name=cleanName(value);if(!validName(name)){setStatus('الاسم يجب أن يكون من حرفين إلى 16 حرفاً.','error');return;}nickname=name;localStorage.setItem('t5yt_mp_nickname',name);if(host)broadcast({type:'host-name',name});else send(hostConn,{type:'rename',name});renderLobby();setStatus('تم تغيير الاسم.','success');}
function syncConfigFromForm(){const config={...(api()?.getRaceConfig?.()||{}),track:$('#t5mp-track')?.value,time:+($('#t5mp-time')?.value||0),weather:+($('#t5mp-weather')?.value||0),trafficEnabled:!!$('#t5mp-traffic')?.checked};if(!api()?.setRaceConfig?.(config))throw new Error('المسار غير صالح.');roomConfig=config;broadcast({type:'config',config});return config;}
function scheduleStart(options){if(startTimer)clearTimeout(startTimer);closeUI();const load=$('#load');load.innerHTML='تخياط تايم<small>جاري تجهيز اللاعبين…</small>';load.hidden=false;const wait=Math.max(0,(options.startAt||Date.now()+3000)-Date.now());startTimer=setTimeout(()=>{startTimer=null;api()?.startRace?.({multiplayer:true,count:options.count,client:!!options.client,slot:options.slot||0,trafficEnabled:!!options.trafficEnabled});},wait);}
function startMultiplayer(){if(!host||!connected)return;let config;try{config=syncConfigFromForm();}catch(e){setStatus(e.message,'error');return;}const startAt=Date.now()+4500;let slot=1;for(const c of conns.values()){if(c.accepted){send(c,{type:'start',count:conns.size+1,config,trafficEnabled:config.trafficEnabled,slot,startAt});slot++;}}scheduleStart({count:conns.size+1,slot:0,trafficEnabled:config.trafficEnabled,client:false,startAt});}
function onClick(e){const b=e.target.closest('[data-mp]');if(!b)return;const a=b.dataset.mp;
 if(a==='close'){closeUI();return;}if(a==='create'){createRoom();return;}if(a==='join-panel'){$('#t5mp-join-panel').hidden=false;$('#t5mp-code')?.focus();return;}if(a==='join'){joinRoom();return;}
 if(a==='copy'){if(navigator.clipboard?.writeText)navigator.clipboard.writeText(code).then(()=>setStatus('تم نسخ رمز الغرفة.','success')).catch(()=>setStatus('انسخ الرمز الظاهر يدوياً.'));else setStatus('انسخ الرمز الظاهر يدوياً.');return;}
 if(a==='rename'){renamePlayer();return;}if(a==='leave'){if(host)broadcast({type:'room-closed'});else send(hostConn,{type:'leave'});cleanup();showHome();return;}if(a==='start-race'){startMultiplayer();return;}}
function onInput(e){if(e.target.id==='t5mp-code')e.target.value=safeCode(e.target.value);}
function ensureButton(){const menu=$('#screen .menu');if(!menu||$('#t5mp-open'))return;const b=document.createElement('button');b.id='t5mp-open';b.type='button';b.textContent='🌐 اللعب الجماعي';b.addEventListener('click',open);menu.appendChild(b);mount();}
function tickNetwork(){if(!connected||!peer)return;const state=api()?.snapshot?.();if(!state)return;if(host){players.set(peer.id,{id:peer.id,name:nickname,host:true,state});api().remotes=Array.from(players.values()).filter(p=>p.id!==peer.id&&p.state).map(p=>({...p.state,name:p.name,id:p.id}));broadcast({type:'snapshot',players:Array.from(players.values()),traffic:roomConfig?.trafficEnabled===false?[]:api()?.getTrafficSnapshot?.()||[]});}else send(hostConn,{type:'state',state});}
function onlineHandler(){if(!navigator.onLine)setStatus('انقطع الإنترنت.','error');}
function init(){mount();const screenEl=$('#screen');if(screenEl){const obs=new MutationObserver(ensureButton);obs.observe(screenEl,{childList:true,subtree:true});}ensureButton();window.addEventListener('online',onlineHandler);window.addEventListener('offline',onlineHandler);window.addEventListener('beforeunload',()=>{if(host)broadcast({type:'room-closed'});});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#t5mp-overlay').hidden)closeUI();});setInterval(tickNetwork,66);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();