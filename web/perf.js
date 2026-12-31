'use strict';
// ===== قياس الأداء (اختياري) وحماية من انهيار ذاكرة الرسوميات =====
window.autoK=1;
{const box=document.createElement('div');box.style.cssText='position:fixed;bottom:2px;left:50%;transform:translateX(-50%);z-index:99;font:12px monospace;color:#7dffb0;background:#000a;padding:2px 6px;pointer-events:none;direction:ltr';box.hidden=true;document.body.appendChild(box);
 let js=0,last=0,n=0,sum=0,worst=0,was=false;const r0=render;
 // عدّ أوامر الرسم
 let dc=0;const da=gl.drawArrays.bind(gl);gl.drawArrays=(m,f,c)=>{dc++;da(m,f,c);};
 render=function(dt){const t0=performance.now();r0(dt);js+=performance.now()-t0;const live=game.on&&!game.paused,now=performance.now();
  if(live&&!was)window.autoK=1;
  if(!live){was=game.on;last=0;js=n=sum=worst=dc=0;box.hidden=true;return;}was=true;
  if(last){const ms=now-last;if(ms<500){n++;sum+=ms;worst=Math.max(worst,ms);}}last=now;
  if(sum<2000)return;const avg=sum/n;
  box.hidden=!save.set.meter;box.textContent=`${Math.round(1000/avg)} FPS  ${avg.toFixed(0)}ms  max ${worst.toFixed(0)}ms  rt ${RT?RT.w+'x'+RT.h:cv.width+'x'+cv.height}  draws ${Math.round(dc/(n+1))}  cpu ${(js/n).toFixed(0)}ms`;
  // لا يعمل إلا إذا فعّله اللاعب من الإعدادات
  if(save.set.auto&&avg>Math.max(42,1600/save.set.fps))window.autoK=Math.max(.6,window.autoK-.15);
  js=n=sum=worst=dc=0;};}
// إذا نفدت ذاكرة GPU: نعيد التحميل، وننزل من Ultra إلى High فقط إن حدث ذلك أثناء اللعب
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!document.hidden&&game.on&&save.set.q===3){save.set.q=2;persist();}setTimeout(()=>location.reload(),300);});
