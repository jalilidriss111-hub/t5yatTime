'use strict';
// ===== التقدم بالدينار، الرادار والرسائل، الصحة، حرارة المحرك =====
(()=>{
const ENGINE=60000;
// البداية بأضعف سيارة، والأسعار غالية
const PRICE={ibiza:600000,leon:1100000,coolray:1400000,accent:420000,passatb5:800000,patrol:2400000,passatb8:2900000,zr1:5200000,lc500:6000000,g63:9000000,aventador:15000000,logan:0,polo:90000,picanto:120000,master:250000,duster:300000,doblo:350000,p208:450000,megane:650000,hilux:700000,golf6:900000,golf7:1000000,octavia:1100000,clio:1300000,a6:1700000,tiguan:1900000,e50:2300000,elantra:2700000,golfr:3200000,rs3:3800000};
for(const c of CARS)if(c.id in PRICE)c.price=PRICE[c.id];
if(!save.eco){save.eco=1;save.money=0;save.owned=['logan'];save.car='logan';persist();}
/* مؤقتا: خيار فتح كل السيارات راجع للتجربة */if(!save.eco2){save.eco2=1;save.set.unlock=true;persist();}if(screen==='main')show('main');

const css=document.createElement('style');css.textContent=`
#gp{position:fixed;inset:0;pointer-events:none;z-index:5;direction:rtl}
#gp .hp{position:absolute;top:58px;left:50%;transform:translateX(-50%);width:150px;height:8px;background:#0007;border-radius:6px;overflow:hidden}
#gp .hp i{display:block;height:100%;background:#43c97a}
#gp .lamp{position:absolute;top:74px;left:50%;transform:translateX(-50%);background:#b3261e;color:#fff;padding:5px 14px;border-radius:20px;font-weight:700;animation:gpb .6s infinite alternate;white-space:nowrap}
@keyframes gpb{to{opacity:.35}}
#gpo{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#080b10cc;direction:rtl}
#gpo .pl{background:#141a22;color:#fff;border-top:6px solid #f2b134;border-radius:4px 28px 4px 28px;padding:22px 34px;text-align:center;min-width:280px}
#gpo h2{margin:0 0 6px;font-size:1.7em;color:#f2b134}
#gpo button{pointer-events:auto;margin:12px 6px 0;padding:10px 20px;border:0;border-radius:12px;background:#f2b134;color:#141a22;font:inherit;font-weight:700}
#gpo .tk{background:#f4efe2;color:#17202b;width:min(560px,92vw);max-height:94vh;overflow:auto;border-radius:18px;display:grid;grid-template-columns:150px 1fr;pointer-events:auto}
#gpo .st{background:#0f6b4f;color:#f4efe2;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:14px;border-left:4px dashed #f4efe2}
#gpo .st b{font-size:2.4em;color:#ffd166}
#gpo .bd{padding:14px 18px;text-align:right}
#gpo .rw{display:flex;justify-content:space-between;border-bottom:1px dotted #17202b55;padding:3px 0}
#gpo .bd button{margin:10px 0 0 8px;padding:8px 14px;border-radius:30px;background:#17202b;color:#f4efe2}
#gpo .bd button:first-of-type{background:#e4572e}`;
document.head.appendChild(css);
const ui=document.createElement('div');ui.id='gp';ui.innerHTML='<div class="hp" hidden><i></i></div><div class="lamp" hidden></div>';document.body.appendChild(ui);
const bar=ui.children[0],lamp=ui.children[1];
const say_=(s,t=2.4)=>msgs.push({t,s});
const solo=()=>!window.T5YAT_MP_API?.mp&&!save.race.free;

let last=null,G=null,resume=0;
function overlay(title,text,btns){game.paused=true;for(const k in inp)inp[k]=0;const o=document.createElement('div');o.id='gpo';
 o.innerHTML=`<div class="pl"><h2>${title}</h2><div>${text}</div>${btns.map(([l],i)=>`<button data-i="${i}">${l}</button>`).join('')}</div>`;
 o.onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;o.remove();game.paused=false;btns[+i][1]();};document.body.appendChild(o);}
const home=()=>{endRace();show('main');};
function engineDead(){const st=carState(save.car);overlay('المحرك تاكل 🔧',`السيارة حبست. محرك جديد: <b>${fmt(ENGINE)} دج</b><br>رصيدك: ${fmt(save.money)} دج`,[
 ['اشري محرك',()=>{if(save.money>=ENGINE){save.money-=ENGINE;st.wear=0;st.blown=false;P.temp=.2;persist();say_('محرك جديد! سوق بالعقل');}else{say_('ما عندكش الدراهم الكافية');G.dead=false;home();return;}G.dead=false;}],
 ['ارجع للمرآب',()=>{endRace();gCar=save.car;show('garage');}]]);}

const base=hit;
hit=function(power){base(power);if(G&&solo()&&!G.crashed){G.hp-=Math.min(34,6+power*1.6);G.clean=0;G.drift=0;
 if(G.hp<=0){G.crashed=true;board();}}};
function board(){const cp=Math.floor(P.s/500)*500,rows=[['المسافة',(P.dist/1000).toFixed(1)+' كم'],['أعلى سرعة',Math.round(G.top*3.6)+' كم/س'],['تجاوزات قريبة',P.nears],['أحسن سلسلة',G.streak],['ربحت',fmt(save.money-G.wallet)+' دج'],['رصيدك',fmt(save.money)+' دج']];
 game.paused=true;for(const k in inp)inp[k]=0;const o=document.createElement('div');o.id='gpo';
 o.innerHTML=`<div class="tk"><div class="st"><span>وقفت هنا</span><b>${fmt(P.score)}</b><span>نقطة</span></div><div class="bd"><h2>يا خويا... الحديد تعوج!</h2>${rows.map(([k,v])=>`<div class="rw"><span>${k}</span><b>${v}</b></div>`).join('')}${cp?'<button data-a="cp">كمل من الكيلومتر '+cp/1000+'</button>':''}<button data-a="new">من الصفر</button><button data-a="gar">المرآب</button><button data-a="home">الرئيسية</button></div></div>`;
 o.onclick=e=>{const a=e.target.dataset.a;if(!a)return;o.remove();game.paused=false;persist();if(a==='cp'){resume=cp;startRace({});}else if(a==='new')startRace({});else if(a==='gar'){endRace();gCar=save.car;show('garage');}else home();};document.body.appendChild(o);}

const step=sim;
sim=function(dt){
 if(!game.on||!P)return step(dt);
 const st=carState(save.car);
 if(P!==last){last=P;G={hp:100,drift:0,clean:1,slow:0,cool:0,hot:0,dead:false,crashed:false,radar:false,top:0,streak:0,wallet:save.money};if(st.blown)st.wear=1;
  if(resume){const r=roadAt(resume,2.9),s=P.st;P.s=resume;P.lat=2.9;s.x=r.x;s.z=r.z;s.psi=camYaw=r.yaw;s.vx=s.vz=0;P.y=r.y;P.idx=r.i;resume=0;}}
 if(st.wear>=1){st.wear=1;st.blown=true;if(!G.dead){G.dead=true;engineDead();}P.st.vx*=.9;P.st.vz*=.9;}
 step(dt);G.cool-=dt;
 const v=Math.max(0,P.v);G.top=Math.max(G.top,v);G.streak=Math.max(G.streak,P.combo);
 // التخييط بالدريفت يربح الدينار
 if(P.st.drift>11&&v>7&&P.crash<=0)G.drift+=dt;else{if(G.drift>1.1&&P.crash<=0){const da=Math.round(G.drift*150);save.money+=da;say_(`جبتها فور! +${fmt(da)} دج`);persist();}G.drift=0;}
 // سياقة بالعقل
 G.slow=v>2&&v<9?G.slow+dt:0;if(G.slow>7&&G.cool<=0){say_(['بالعقل راك تمشي، فيتاس ما صراتش','وين راك رايح بهاد السرعة؟ زيد شوية','السلحفاة فاتتك!'][Math.random()*3|0]);G.slow=0;G.cool=25;}
 // تحذير الرادار قبل الوصول
 if(typeof EV==='object'&&EV&&EV.cpOn&&!G.radar){const rs=Math.max(60,EV.cp-280);if(P.s>rs-130&&P.s<rs){G.radar=true;say_('فالدورة هاذي كاين رادار، نقص!',3);AU.tone(1500,.1,.2);}}
 // الحرارة: إنذار ثم تآكل إذا تجاهلتو
 const hot=P.temp>.76;G.hot=hot?G.hot+dt:0;
 if(hot&&G.hot>6&&inp.gas){st.wear=Math.min(1,st.wear+dt*.015);if(G.cool<=0){say_('المحرك راهو يتآكل، ارخف!');G.cool=8;}}
 lamp.hidden=!hot;if(hot)lamp.textContent=G.hot>6?'⚠️ المحرك يتآكل — ارخف حالاً':'🌡️ المحرك سخن — نقص السرعة';
};
setInterval(()=>{const on=game.on&&G&&screen==='race';ui.hidden=!on;if(!on)return;bar.hidden=!solo();bar.firstChild.style.width=Math.max(0,G.hp)+'%';bar.firstChild.style.background=G.hp>50?'#43c97a':G.hp>25?'#f2b134':'#e0483c';},200);
})();
