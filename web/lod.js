'use strict';
// ===== تفاصيل سيارات الزحمة حسب المسافة: بعيدة (خفيفة)، متوسطة (بالعجلات والأضواء)، قريبة (الموديل الكامل)، بانتقال سلس =====
(()=>{
let nFull=0,frame=-1,lastP=null;
const ready=(id,l)=>l===0||(l===1?!!carCache[id+'_lo']:!!carCache[id]);
// التجهيز يحبس اللعبة (حتى نص ثانية للموديل): يصرا مرة وحدة في شاشة التحميل، وما يصراش وأنت تسوق
const FULL=5,wait=ms=>new Promise(r=>setTimeout(r,ms));
async function warm(){const box=$('#load'),was=game.paused,ids=[...new Set(traffic.map(t=>t.id))];if(!ids.length)return;
 const text=box.innerHTML;game.paused=true;box.hidden=false;
 try{let full=ids.filter(id=>carCache[id]).length;
  for(let i=0;i<ids.length;i++){const id=ids[i];box.innerHTML=`<small>سيارات الطريق ${i+1}/${ids.length}</small>`;await wait(20);
   if(window.MODELS_LO&&MODELS_LO[id])prepCar(id,true);
   if(!carCache[id]&&full<FULL){await LD.car(id);await wait(0);prepCar(id);full++;}}}catch(e){console.warn(e);}
 box.innerHTML=text;box.hidden=true;game.paused=was;}
addEventListener("DOMContentLoaded",()=>{const step=sim;sim=function(dt){if(game.on&&P&&P!==lastP){lastP=P;warm();}return step(dt);};});
window.npcCar=function(P_,t,pos,yaw,st,look,depth,d){
 const draw=l=>drawCar(P_,t.id,pos,yaw,st,look,l===0?true:l===1?'mid':false,depth);
 if(depth||P_!==main3)return draw(d<22&&ready(t.id,2)?2:0);
 if(frame!==time){frame=time;nFull=0;}
 const cur=t.lv||0;
 // هامش بين الصعود والنزول باش ما ترمشش، و6 موديلات كاملة على الأكثر
 let l=d<(cur===2?34:28)&&nFull<6?2:d<(cur>=1?80:70)?1:0;
 while(l>0&&!ready(t.id,l))l--;
 if(l===2)nFull++;
 if(t.lv===undefined){t.lv=l;t.fade=1;}
 else if(l!==cur&&!(t.fade<1)){t.from=cur;t.lv=l;t.t0=time;t.fade=0;}
 if(t.fade<1){t.fade=Math.min(1,(time-t.t0)/.35);}
 if(!(t.fade<1))return draw(t.lv);
 // الانتقال: القديم، ثم الجديد يبان فوقو بالتدريج
 draw(t.from);
 gl.enable(gl.BLEND);gl.blendColor(0,0,0,t.fade);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA,gl.ZERO,gl.ONE);
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);draw(t.lv);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.BLEND);};
})();
