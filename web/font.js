'use strict';
// ===== خط اللعبة (Almadinah) للواجهة وللكتابة داخل اللعبة =====
(()=>{
const s=document.createElement('style');s.textContent="@font-face{font-family:Madina;src:url('fonts/Almadinah_Bold.otf');unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF;size-adjust:115%}@font-face{font-family:Madina;src:url('fonts/Almadinah_Bold.ttf');unicode-range:U+0000-05FF}body,body *{font-family:Madina,system-ui,sans-serif!important}";document.head.appendChild(s);
const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');
Object.defineProperty(CanvasRenderingContext2D.prototype,'font',{configurable:true,get:d.get,set(v){d.set.call(this,v.replace(/(\d+(\.\d+)?px(\/\S+)?\s+)/,'$1Madina,'));}});
document.fonts?.load('16px Madina','تT5');
})();
