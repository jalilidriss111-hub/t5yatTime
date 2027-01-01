'use strict';
// ===== الحفظ =====
const SAVE_KEY='t5yat-save-v1';
const DEF={opt:{es:false,fog:false,alt:false,hbrev:false},money:0,best:{},car:'polo',owned:['polo'],cars:{},set:{steer:'wheel',sens:1,us:false,fps:60,q:2,sfx:.8,turbo:true,music:.35,nitro:'manual',unlock:true,traffic:1,npc:1,drive:'easy',bld:true,trees:true,haze:true,shadows:true,lamps:true,beam:true,mirrors:true,bloom:true,res:1,meter:false,aa:true,auto:false,assist:true,gearbox:'auto'},race:{track:'arc',time:1,weather:0}};
let save=JSON.parse(JSON.stringify(DEF));
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s){save={...save,...s,set:{...save.set,...s.set},race:{...save.race,...s.race}};}}catch(e){}
if(!save.hud2){save.hud2=1;if(save.set.steer==='arrows')save.set.steer='wheel';}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
function carState(id){return save.cars[id]||(save.cars[id]={paint:null,rim:0,rimSize:1,tint:1,spoiler:false,intake:false,turbo:false,stage:0,smoke:.4,wear:0,parts:[]});}
const isOwned=id=>save.set.unlock||save.owned.includes(id);
function powerMult(st){return (st.intake?1.08:1)*(st.turbo?1.35:1)*[1,1.15,1.28][st.stage];}
function tunedCar(id){const c=CARS.find(c=>c.id===id),st=carState(id),m=powerMult(st)*(1-Math.max(0,st.wear-.5)*.6);
 return{...c,vmax:Math.round(c.vmax*1.14),hp:Math.round(c.hp*m),P:c.P*m*1.45,a0:c.a0*(1+(m-1)*.65)*1.14,turn:c.turn*(1-st.wear*.1)};}
