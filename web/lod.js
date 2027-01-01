'use strict';
// ===== تفاصيل سيارات الزحمة حسب المسافة: بعيدة (خفيفة)، متوسطة (بالعجلات والأضواء)، قريبة (الموديل الكامل)، بانتقال سلس =====
(()=>{
const want=new Map();let nFull=0,frame=-1;
const ready=(id,l)=>l===0||(l===1?!!carCache[id+'_lo']:!!carCache[id]);
// تجهيز موديل واحد في كل مرة، قبل ما تقرب السيارة، باش ما يصراش تلسق
let busy=false;setInterval(()=>{if(busy||!game.on||!want.size)return;const[key,[id,l]]=want.entries().next().value;want.delete(key);busy=true;
 const done=()=>busy=false;
 if(l===1){if(window.MODELS_LO&&MODELS_LO[id])try{prepCar(id,true);}catch(e){}done();}
 else LD.car(id).then(()=>setTimeout(()=>{try{prepCar(id);}catch(e){}done();},30),done);},250);
const need=(id,l)=>{if(!ready(id,l))want.set(id+l,[id,l]);};
window.npcCar=function(P_,t,pos,yaw,st,look,depth,d){
 const draw=l=>drawCar(P_,t.id,pos,yaw,st,look,l===0?true:l===1?'mid':false,depth);
 if(depth||P_!==main3)return draw(d<22&&ready(t.id,2)?2:0);
 if(frame!==time){frame=time;nFull=0;}
 if(d<150)need(t.id,1);if(d<70)need(t.id,2);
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
