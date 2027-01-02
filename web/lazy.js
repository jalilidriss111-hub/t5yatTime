'use strict';
// ===== بدء سريع: القائمة أولا، والعالم ثلاثي الأبعاد بعدها =====
{const box=$('#load');
 const progress=(k,t)=>{box.innerHTML=`تخياط تايم<small>${t||'جاري التحميل…'} ${Math.round(k*100)}%</small><i><b style="width:${k*100}%"></b></i>`;};
 const pause=()=>new Promise(r=>setTimeout(r,0));
 const start0=startRace;let starting=false;
 startRace=async function(options){if(starting)return;starting=true;AU.init();
  try{const files=[[()=>LD.car(save.car),5],[()=>LD.load('models_lo.js'),9],[()=>LD.load('npc.js'),13]],total=27+10;let done=0;box.hidden=false;progress(0);
   for(const[f,w]of files){await f();done+=w;progress(done/total);await pause();}
   // تجهيز سيارات الزحمة واحدة واحدة حتى لا تتجمد الشاشة
   let i=0;for(const c of CARS){prepCar(c.id,true);lightMesh(c.id);progress((done+10*++i/CARS.length)/total,'تجهيز السيارات');await pause();}
   for(const m of[...Object.values(NPC),...OFFICER.f,...OFFICER.walk,OFFICER.stop]){npcMesh(m);await pause();}
   box.hidden=true;start0(options);}
  catch(e){box.innerHTML='تعذّر التحميل<small>تأكد من الإنترنت ثم أعد المحاولة</small>';setTimeout(()=>box.hidden=true,2500);}
  starting=false;};
 // خلفية القائمة: تُبنى بعد أول لمسة
 const wake=()=>{if(game.menu3d)return;game.menu3d=true;LD.load('engsnd.js').then(()=>LD.load('sounds.js')).catch(()=>{});setTimeout(()=>{if(!game.on&&!starting){buildWorld(save.race.track,Q());LD.car(save.car);}},250);};
 addEventListener('pointerdown',wake,{once:true});addEventListener('keydown',wake,{once:true});}
