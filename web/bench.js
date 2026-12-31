'use strict';
// ===== فحص الأداء في الهاتف: افتح الموقع بـ ?bench وابدا السباق =====
// يطفي كل جزء وحدو بضع ثواني ويعرض الجدول؛ ما يبدل حتى إعداد محفوظ
{const m=location.search.match(/[?&]bench(?:=([\d.]+))?/);if(m){
 const SEC=+m[1]||4,box=document.createElement('div');
 box.style.cssText='position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:20000;background:#000d;color:#7dffb0;font:700 13px monospace;padding:8px 12px;border-radius:8px;white-space:pre;direction:rtl;pointer-events:none;text-align:right';box.hidden=true;document.body.appendChild(box);
 const flag=k=>{let v;return[()=>{v=save.set[k];save.set[k]=false;},()=>{save.set[k]=v;}];};
 let ov,ds,cap,tr;
 const TESTS=[
  ['كلش شاعل',()=>{},()=>{}],
  ['بلا أشجار',...flag('trees')],
  ['بلا مرايا',...flag('mirrors')],
  ['بلا عدادات (رسم 2D)',()=>{ov=overlay;overlay=()=>{};h2d.style.display='none';},()=>{overlay=ov;h2d.style.display='';}],
  ['بلا أزرار (HTML)',()=>{$('#hud').style.display='none';},()=>{$('#hud').style.display='';}],
  ['بلا هاتف',()=>{cap=PHONE.capture;PHONE.capture=()=>{};},()=>{PHONE.capture=cap;}],
  ['بلا زحمة',()=>{tr=traffic;traffic=[];},()=>{traffic=tr;}],
  ['بلا العالم',()=>{ds=drawScene;drawScene=()=>{};},()=>{drawScene=ds;}],
  ['دقة صغيرة جدا',()=>{window.autoK=.25;},()=>{window.autoK=1;}]];
 let i=0,t0=0,last=0,n=0,sum=0,out=[],done=false,auto;
 const r0=render;render=function(dt){r0(dt);
  if(done||!game.on||game.paused){last=0;return;}
  const now=performance.now();box.hidden=false;
  if(!t0){t0=now;n=sum=0;if(i===0){auto=save.set.auto;save.set.auto=false;}TESTS[i][1]();}
  // أول ثانية بعد كل تبديل ما تتحسبش
  if(last&&now-t0>Math.min(1000,SEC*300)){n++;sum+=now-last;}last=now;
  box.textContent=out.concat(`نقيس: ${TESTS[i][0]} (${i+1}/${TESTS.length})`).join('\n');
  if(now-t0>SEC*1000&&n>2){TESTS[i][2]();const ms=sum/n;out.push(`${TESTS[i][0]}: ${ms.toFixed(0)}ms  ${Math.round(1000/ms)}fps`);t0=last=0;
   if(++i===TESTS.length){done=true;save.set.auto=auto;box.textContent=out.concat(`${cv.width}x${cv.height} q${save.set.q} — صوّر هذا الجدول`).join('\n');}}};
}}
