'use strict';
// ===== خط اللعبة (Kaman) للواجهة وللكتابة داخل اللعبة =====
(()=>{
const s=document.createElement('style');s.textContent="@font-face{font-family:Kaman;src:url('fonts/kaman-Regular.otf');size-adjust:128%}body,body *{font-family:Kaman,system-ui,sans-serif!important}";document.head.appendChild(s);
const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');
Object.defineProperty(CanvasRenderingContext2D.prototype,'font',{configurable:true,get:d.get,set(v){d.set.call(this,v.replace(/(\d+(\.\d+)?px(\/\S+)?\s+)/,'$1Kaman,'));}});
document.fonts?.load('16px Kaman');
})();
