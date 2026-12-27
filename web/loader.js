'use strict';
// ===== التحميل التدريجي: كل ملف ثقيل يُجلب عند الحاجة فقط =====
const MODELS={},SONGS=[];
const LD={p:{},load(src){return this.p[src]||(this.p[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=()=>ok();
  s.onerror=()=>{delete this.p[src];s.remove();no(new Error(src));};document.head.appendChild(s);}));},
 car(id){return MODELS[id]?Promise.resolve():this.load(`m/${id}.js`);}};
