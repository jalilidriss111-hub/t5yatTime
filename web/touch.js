'use strict';
// ===== اللمس: كل إصبع يُتابَع وحده (دعس + دوران في نفس الوقت) =====
{const hud=$('#hud'),wheel=$('#wheel'),held=new Map();let wid=null,a0=0,rot=0;
 const ang=t=>{const r=wheel.getBoundingClientRect();return Math.atan2(t.clientY-r.top-r.height/2,t.clientX-r.left-r.width/2);};
 const press=b=>{const k=b.dataset.k;AU.init();if(k==='high'&&P){game.flash=1;flashTraffic(P);AU.tone(1500,.06,.05);}if(k==='horn'&&P)flashTraffic(P);inp[k]=1;b.classList.add('on');};
 const release=b=>{if([...held.values()].includes(b))return;inp[b.dataset.k]=0;b.classList.remove('on');};
 hud.addEventListener('touchstart',e=>{for(const t of e.changedTouches){
   if(wheel.contains(t.target)){e.preventDefault();wid=t.identifier;a0=ang(t);continue;}
   const b=t.target.closest&&t.target.closest('[data-k]');if(b){e.preventDefault();held.set(t.identifier,b);press(b);}}},{passive:false});
 hud.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){
   if(t.identifier===wid){const n=ang(t);let d=n-a0;a0=n;d=Math.atan2(Math.sin(d),Math.cos(d));rot=Math.max(-7.85,Math.min(7.85,rot+d));game.wheel=rot/7.85;wheel.style.transform=`rotate(${rot}rad)`;continue;}
   const b=held.get(t.identifier);if(b&&b.classList.contains('arrow')){const el=document.elementFromPoint(t.clientX,t.clientY),n=el&&el.closest('.arrow');if(n&&n!==b){held.set(t.identifier,n);release(b);press(n);}}}},{passive:false});
 const end=e=>{for(const t of e.changedTouches){if(t.identifier===wid){wid=null;rot=0;game.wheel=0;wheel.style.transform='';}
   const b=held.get(t.identifier);if(b){held.delete(t.identifier);release(b);}}};
 addEventListener('touchend',end);addEventListener('touchcancel',end);
 for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});}
