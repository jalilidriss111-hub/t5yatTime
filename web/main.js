'use strict';
// ===== الحلقة الرئيسية =====
const h2d=$('#h2d'),g2=h2d.getContext('2d');
{const proto=CanvasRenderingContext2D.prototype;if(!proto.roundRect)proto.roundRect=function(x,y,w,h){this.rect(x,y,w,h);};}
const inp={left:0,right:0,gas:0,brake:0,hand:0,horn:0,high:0,nitro:0};
const game={on:false,paused:false,ghost:false,cam:0,lights:false,lm:0,ind:0,t:0,blink:false,wheel:0,tilt:0};
let P=null; // حالة اللاعب
const GEARS=[0,.16,.29,.43,.58,.77,1.02];
let time=0,shake=0,camYaw=0,msgs=[];
const Q=()=>QUALITY[save.set.q];
function applySettings(){if(!save.opt.es)save.set.us=false;$('#us').hidden=!save.opt.es;$('#us').classList.toggle('on',save.set.us);const s=save.set.steer;$('#wheel').hidden=s!=='wheel';
 document.querySelectorAll('.arrow').forEach(b=>b.hidden=s!=='arrows');$('#hud').classList.toggle('wheelmode',s==='wheel');$('#nitro').hidden=save.set.nitro!=='manual';$('#up').hidden=$('#dn').hidden=save.set.gearbox!=='manual';markGear();}
function envNow(){const r=save.race,t=r.time,w=r.weather;
 const E=[{sun:[-.5,.6,.4],sc:[.82,.78,.7],amb:[.5,.53,.6],top:[.28,.52,.86],fog:[.76,.84,.93]},
  {sun:[-.75,.24,.5],sc:[.95,.6,.3],amb:[.48,.4,.43],top:[.26,.36,.62],fog:[.95,.66,.46]},
  {sun:[.4,.7,-.35],sc:[.17,.21,.34],amb:[.16,.18,.27],top:[.015,.025,.07],fog:[.06,.085,.15]}][t];
 const k=[0,.6,.9][w],grey=v=>{const l=(v[0]+v[1]+v[2])/3*.92;return v.map(c=>c*(1-k)+l*k);};
 return{sun:vnorm(E.sun),sc:E.sc.map(c=>c*(1-k*.7)),amb:E.amb.map(c=>c*(1+k*.12)),top:grey(E.top),fog:grey(E.fog),night:t===2?1:0,wet:w===2?1:0,clouds:[.15,.85,1][w],fogK:[1,1.15,1.5][w]};}
// ===== بداية ونهاية السباق =====
function loading(f){$('#load').hidden=false;setTimeout(()=>{f();$('#load').hidden=true;},40);}
function startRace(options={}){AU.init();loading(()=>{
 buildWorld(save.race.track,Q());const car=tunedCar(save.car),st=newState(),slot=Math.max(0,Math.min(7,options.slot|0)),r=roadAt(14,2.9);st.x=r.x;st.z=r.z;st.psi=r.yaw;camYaw=r.yaw;
 P={car,st,s:14,lat:2.9,v:0,y:r.y,idx:r.i,time:0,score:0,combo:0,comboT:0,nitro:.5,temp:.2,rpm:900,gear:1,man:1,rev:false,spin:0,crash:0,nears:0,wasGas:0,dist:0};
 Object.assign(game,{on:true,paused:false,ghost:false,ind:0,lights:save.race.time===2,lm:save.race.time===2?3:0,finished:false});$('#lights').classList.toggle('on',game.lights);WIPE.on=false;WIPE.phase=0;$('#wiper').classList.remove('on');screenDrops.length=0;parts.length=0;skids.length=0;msgs=[];
 const mp=!!options.multiplayer;if(window.T5YAT_MP_API){window.T5YAT_MP_API.mp=mp;window.T5YAT_MP_API.isClient=!!options.client;window.T5YAT_MP_API.remotes=[];}
 const trafficCount=mp?(options.trafficEnabled&&!options.client?10:0):Math.round(Q().traffic*save.set.traffic*1.3);initTraffic(trafficCount,14);
 if(mp&&slot){P.s+=slot*9;const q=roadAt(P.s,P.lat);st.x=q.x;st.z=q.z;st.psi=camYaw=q.yaw;P.y=q.y;P.idx=q.i;}
 $('#hud').classList.remove('ghost');$('#extra').hidden=true;applySettings();show('race');if(save.set.steer==='tilt')askTilt();});}
function endRace(){if(!game.on)return;game.on=false;persist();for(const k in inp)inp[k]=0;}
function finish(){const id=save.race.track,t=P.time,reward=Math.round((W.len*1.6+P.score*2)*(1+save.race.weather*.15));save.money+=reward;
 const rec=!save.best[id]||t<save.best[id];if(rec)save.best[id]=t;endRace();screen='result';$('#hud').hidden=true;
 scr.innerHTML=win('وصلت! 🏁',`<div style="text-align:center;font-size:1.3em;line-height:2"><div>الوقت: <b>${clock(t)}</b> ${rec?'⭐ رقم قياسي جديد':''}</div><div>نقاط المناورة: <b>${fmt(P.score)}</b> (${P.nears} تجاوزات قريبة)</div><div>الربح: <b>${fmt(reward)} دج</b></div><button class="go" data-start>أعد السباق</button> <button class="go" data-go="main">القائمة</button></div>`);}
function hit(power){const st=carState(save.car);shake=Math.min(1,shake+power*.08);AU.burst(700,Math.min(.9,.2+power*.06),.3);P.combo=0;
 for(let i=0;i<14;i++)puff([P.st.x,P.y+.6,P.st.z],[(Math.random()-.5)*7,Math.random()*4,(Math.random()-.5)*7],[1,.75,.25],1,.12,.35+Math.random()*.3,-.01);}
function sim(dt){
 const s=P.st,car=P.car,env=envNow();P.time+=dt;
 let steer=inp.right-inp.left;if(save.set.steer==='wheel')steer=game.wheel;if(save.set.steer==='tilt'&&!steer)steer=game.tilt;
 // مساعدة المنعطف: نحسب انحناء الطريق أمام السيارة
 let curve=0;const ez=save.set.drive==='easy';if((save.set.assist||ez)&&!P.rev){const yaw=i=>{const t=W.T[Math.max(0,Math.min(W.N-1,i))];return Math.atan2(t[0],t[1]);},i=P.idx,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  curve=-wrap(yaw(i+4)-yaw(i-1))/20*Math.max(0,s.speed||0)*Math.max(0,Math.cos(s.psi-yaw(i)));}
 // علبة السرعة: في الوضع اليدوي يحدّ الغيار من السرعة ومن العزم
 let power=1;if(save.set.gearbox==='manual'){const f=Math.max(0,s.speed||0)/(car.vmax/3.6),g=P.man;if(f>GEARS[g])power=0;else if(g>1&&f<GEARS[g-1]*.7)power=Math.max(.25,f/(GEARS[g-1]*.7));}
 step(ez?{...car,turn:11,lat:2.3,stab:1,v0:34,assist:1}:car,s,{steer:Math.max(-1,Math.min(1,steer*save.set.sens)),gas:inp.gas,brake:inp.brake,hand:inp.hand,rev:P.rev},{wet:env.wet>0,off:false,curve,power},dt);
 let v=s.speed;
 // الوضع السهل: السيارة تستقيم مع الطريق وحدها كي ترفع يدك
 if(ez&&!P.rev&&v>3&&Math.abs(steer)<.08){const t=W.T[P.idx];let d=Math.atan2(t[0],t[1])-s.psi;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<.7)s.psi+=d*Math.min(1,dt*2);}
 // النيترو
 if(P.nitro<=0)P.latch=false;
 const boost=(inp.nitro||P.latch||(save.set.nitro==='auto'&&inp.gas&&P.nitro>.95)||P.auto>0)&&P.nitro>0&&inp.gas;
 if(boost){if(save.set.nitro==='auto')P.auto=1;P.nitro=Math.max(0,P.nitro-dt*.28);s.vx+=Math.sin(s.psi)*5*dt;s.vz+=Math.cos(s.psi)*5*dt;}else P.auto=0;P.boost=boost;
 // الموضع على الطريق
 // وسط المدينة (بعيد على الأوتوروت) الموضع يتحسب من إطار الحي
 const city=window.CITY&&CITY.locate&&CITY.locate(s.x,s.z),span=!city&&P.city?80:6;P.city=!!city;
 let bi=P.idx,bd=1e9;for(let k=-span;k<=span;k++){const i=Math.max(0,Math.min(W.N-1,P.idx+k)),d=(W.P[i][0]-s.x)**2+(W.P[i][1]-s.z)**2;if(d<bd){bd=d;bi=i;}}P.idx=bi;
 const tx=W.T[bi][0],tz=W.T[bi][1],nx=W.Nr[bi][0],nz=W.Nr[bi][1],dx=s.x-W.P[bi][0],dz=s.z-W.P[bi][1];
 let sPos=Math.max(0,Math.min(W.len,bi*4+dx*tx+dz*tz)),lat=dx*nx+dz*nz;
 if(city){sPos=city.s;lat=city.lat;P.idx=Math.round(sPos/4);}
 // الحواجز
 const lo=W.lo||1.35,hi=typeof inPark==='function'&&inPark(sPos)?60:W.hi||8.8;if(!city&&(lat<lo||lat>hi)){const side=lat>hi?1:-1,push=lat>hi?lat-hi:lo-lat;s.x-=nx*side*push;s.z-=nz*side*push;lat=side>0?hi:lo;
  const vn=(s.vx*nx+s.vz*nz)*side;if(vn>0){s.vx-=nx*side*vn*1.15;s.vz-=nz*side*vn*1.15;const k=vn>4?Math.max(.8,1-vn*.012):1-dt*.12;s.vx*=k;s.vz*=k;if(vn>2)s.r*=.6;if(vn>4)hit(vn);
    else if(Math.random()<.3)puff([s.x+nx*side,P.y+.5,s.z+nz*side],[-tx*3,1+Math.random()*2,-tz*3],[1,.8,.3],1,.08,.25,-.01);}
  // ساعد السيارة ترجع موازية للطريق
  let d=Math.atan2(tx,tz)-s.psi;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<1.6&&(Math.sin(s.psi)*nx+Math.cos(s.psi)*nz)*side>-.02)s.psi+=d*Math.min(1,dt*7);}
 if(sPos<6){const r=roadAt(6,lat);s.x=r.x;s.z=r.z;s.vx=s.vz=0;sPos=6;}
 for(const b of W.bumps)if(P.s<b*4&&sPos>=b*4&&v>5){shake=Math.min(1,shake+v*.012);s.vx*=.93;s.vz*=.93;AU.burst(200,.4,.2);}
 P.dist+=Math.abs(sPos-P.s);P.s=sPos;P.lat=lat;v=P.v=s.speed;const r=roadAt(sPos,lat);P.y=r.y;P.slope=r.slope;
 // الزحمة: الاصطدام والتخياط
 if(!window.T5YAT_MP_API?.isClient)updateTraffic(dt,P);P.comboT-=dt;if(P.comboT<=0)P.combo=0;P.crash-=dt;
 const pd=dims(save.car);
 for(const t of traffic){const ds=t.s-P.s,dl=t.lat-P.lat,td=dims(t.id),LX=pd.l+td.l-.15,WX=pd.w+td.w-.08;
  if(Math.abs(ds)<LX&&Math.abs(dl)<WX&&t.dir>0){const rel=v-t.v;if(P.crash<=0){hit(Math.max(3,Math.abs(rel)*.7));P.crash=.6;}
   if(Math.abs(ds)>LX-1.5){const k=ds>0?Math.max(.3,t.v*.85/Math.max(v,1)):1.04;s.vx*=k;s.vz*=k;if(ds>0){s.x-=tx*(LX-ds);s.z-=tz*(LX-ds);t.v+=2;}else{t.v=Math.min(t.v,Math.max(0,v*.8));}}
   else{const side=dl>0?-1:1;s.x+=nx*side*dt*5;s.z+=nz*side*dt*5;t.lat-=side*dt*2;s.vx*=1-dt;s.vz*=1-dt;}}
  if(!t.passed&&t.dir>0&&ds<-2&&ds>-14){t.passed=true;if(Math.abs(dl)<3.3&&v-t.v>4&&P.crash<=0){P.combo++;P.comboT=4;P.nears++;const pts=50*P.combo;P.score+=pts;P.nitro=Math.min(1,P.nitro+.14);msgs.push({t:1.6,s:`تجاوز بارع! +${pts}${P.combo>1?' ×'+P.combo:''}`});AU.tone(880+P.combo*60,.12,.15);}}
  if(ds>4)t.passed=false;}
 // المحرك: الغيارات، الحرارة، التآكل
 const gears=GEARS,f=Math.max(0,v)/(car.vmax/3.6);let gr=1;if(save.set.gearbox==='manual')gr=P.man;else while(gr<6&&f>gears[gr])gr++;
 const rpm=Math.max(900,Math.min(7000,1800+(f-gears[gr-1])/(gears[gr]-gears[gr-1])*4700));if(gr>P.gear&&save.set.turbo&&carState(save.car).turbo)AU.burst(3200,.25,.25,'highpass');
 P.gear=gr;P.rpm+=((inp.gas&&v<2?3200:gr===1?900+f/gears[1]*5600:rpm)-P.rpm)*Math.min(1,dt*9);
 if(P.wasGas&&!inp.gas&&P.rpm>3800&&save.set.turbo&&carState(save.car).turbo)AU.burst(2600,.35,.4,'highpass');
 if(P.wasGas&&!inp.gas&&P.rpm>2800&&(car.pops||/RS|Golf R|AMG|Elantra N|GTI|335/i.test(car.name))&&AU.pops)AU.pops(.7); // فرقعة العادم
 P.wasGas=inp.gas;
 const st=carState(save.car);// الحرارة تطلع فقط وأنت عاصر وبسرعة: من العادي (.35) للإنذار (.76) بعد حوالي 20 كم
 if(inp.gas&&v>20)P.temp=Math.min(1,Math.max(.35,P.temp)+v*dt*(boost?2:1)*.41/20000);else P.temp+=(.35-P.temp)*dt*(P.temp<.35?.05:.025);
 P.spin=(P.spin+v*dt/.32)%6.283;
 // الدخان وآثار العجلات
 const fx=Math.sin(s.psi),fz=Math.cos(s.psi),back=(o,side,h)=>[s.x-fx*o-fz*side,P.y+h,s.z-fz*o+fx*side];
 const amt=st.smoke*(inp.gas?1:.25)+Math.max(0,st.wear-.45)*2+(boost?.6:0);
 if(Math.random()<amt*dt*22){const dark=st.wear>.5||(st.stage&&inp.gas&&Math.random()<.4);puff(back(2.2,.55,.38),[-fx*1.5+Math.random()-.5,.5,-fz*1.5+Math.random()-.5],dark?[.12,.11,.11]:[.75,.76,.8],dark?.4:.18,.25,dark?1.3:.7,dark?1.6:.9);}
 const slip=s.drift>11&&Math.abs(v)>7,burn=inp.gas&&v<4&&v>.2&&car.hp>150,brk=inp.brake&&v>17;
 P.skid=slip?s.drift/30:burn?.6:0;
 if(slip||burn||(brk&&env.wet===0)){for(const side of[-.72,.72]){const a=back(1.3,side,.045);if(P['k'+side]&&Math.hypot(a[0]-P['k'+side][0],a[2]-P['k'+side][2])<6)addSkid(P['k'+side],a);P['k'+side]=a;
    if((slip||burn)&&Math.random()<dt*28)puff(back(1.5,side,.3),[(Math.random()-.5)*2,1,(Math.random()-.5)*2],env.wet?[.8,.85,.9]:[.82,.82,.84],.3,.6,1.2,2.6);}}else P['k-0.72']=P['k0.72']=null;
 if(env.wet&&v>8&&Math.random()<v*dt*1.4)puff(back(1.9,Math.random()<.5?-.75:.75,.15),[-fx*2,1.3,-fz*2],[.75,.8,.9],.2,.35,.55,2);
 if(P.s>W.len-22)finish();
}
// ===== الرسم =====
let gbuild=null;
function garageMesh(){if(gbuild)return gbuild;const b=new Builder();b.quad([-14,0,-12],[14,0,-12],[14,0,12],[-14,0,12],[.3,.31,.34],10);
 for(let i=-12;i<12;i+=2)b.box(i+1,0,-7,.98,6,.15,i%4?[.62,.64,.66]:[.56,.58,.61],0);for(const x of[-10.5,10.5])b.box(x,0,0,.15,6,7.5,[.5,.52,.56],0);
 for(const x of[-6,0,6]){b.box(x,5,-6.6,1.8,.12,.1,[1,.98,.92],6);b.box(x,.0,-6.6,1.6,1.1,.45,[.7,.1,.08],10);for(let y=.3;y<1;y+=.3)b.box(x,y,-6.12,1.5,.03,.02,[.85,.85,.85],10);}
 for(const x of[-2.1,2.1]){b.box(x,0,0,.14,3.6,.2,[.1,.3,.65],10);b.box(x*.72,.02,0,.45,.07,2.4,[.9,.7,.1],10);}
 for(let i=0;i<5;i++)b.box(7.5,.0+i*.28,-4.5,.42,.26,.42,[.08,.08,.09],0,i);b.box(-7.5,0,-4,.7,1.6,.5,[.15,.35,.6],10);return gbuild=b.mesh();}
function setScene(u,E,q,sh){const m=main3;gl.useProgram(m.p);
 gl.uniform3fv(m.u.sunDir,E.sun);gl.uniform3fv(m.u.sunCol,E.sc);gl.uniform3fv(m.u.amb,E.amb);gl.uniform3fv(m.u.skyTop,E.top);gl.uniform3fv(m.u.fogc,E.fog);
 gl.uniform1f(m.u.night,E.night);gl.uniform1f(m.u.wet,E.wet);gl.uniform1f(m.u.fogD,save.set.haze===false?0:1.7/q.dist*E.fogK*(W&&W.fog||1));gl.uniform1f(m.u.detail,q.detail);gl.uniform1f(m.u.time,time);
 gl.uniform1f(m.u.shadowOn,sh&&q.shadow&&save.set.shadows?1:0);gl.uniform1i(m.u.smap,2);gl.uniform1i(m.u.tA,3);gl.uniform1i(m.u.tG,4);gl.uniform1f(m.u.fx,q.name==='Ultra'?1:0);gl.uniform1i(m.u.atex,5);gl.uniform1f(m.u.backK,0);gl.uniform1f(m.u.emis,1);gl.uniform3fv(m.u.paint,[-1,0,0]);gl.uniform1f(m.u.tint,.45);}
// المرايا صغيرة: نفس المشهد بلا تفاصيل Ultra ولا ضجيج الأرضية
const MIRQ=QUALITY.map(q=>({...q,name:'mirror',detail:0}));
function drawMesh(u,m,M){gl.uniformMatrix4fv(u.M,false,M||I4());gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}
function drawScene(u,eye,fwd,q,dist,depth,player){
 // الطريق خلف السائق يختفي في الضباب ولا يُرسم، ويعود عند الرجوع
 const hx=Math.sin(camYaw),hz=Math.cos(camYaw),behind=(x,z)=>game.on?-((x-P.st.x)*hx+(z-P.st.z)*hz):-1e9;
 if(game.on&&!depth){gl.uniform2f(u.ppos,P.st.x,P.st.z);gl.uniform2f(u.pfwd,hx,hz);gl.uniform1f(u.backK,P.city||W.town?0:1);}
 if(!depth)for(const c of W.chunks){const dx=c.x-eye[0],dz=c.z-eye[2],d=Math.hypot(dx,dz);
  // المدينة الكاملة: القريب مرسوم في كل الاتجاهات، والبعيد لي قدامك
  if(W.town){if(d<700&&(d<260||(dx*fwd[0]+dz*fwd[2])/d>-.1)){if(c.m)drawMesh(u,c.m,c.M);if(c.mh&&save.set.bld)drawMesh(u,c.mh,c.M);}continue;}
  // المعلم الكبير يُرى من بعيد
  if(c.land){if(save.set.bld!==null&&d<1700&&behind(c.x,c.z)<330)drawMesh(u,c.m,c.M);continue;}
  // قطع المدينة ما تتقطعش على حساب الاتجاه: الحي بعيد على مركز القطعة
  const town=window.CITY&&CITY.keep&&CITY.keep(c);if(town?d>Math.max(900,dist):d>dist*(W.cull||1)+120||behind(c.x,c.z)>130||dx*fwd[0]+dz*fwd[2]<-190)continue;if(!town&&d>170&&(dx*fwd[0]+dz*fwd[2])/d<.25)continue;if(c.m)drawMesh(u,c.m,c.M);if(c.mt&&save.set.trees&&!(W.lod&&d>W.lod))drawMesh(u,c.mt,c.M);if(c.mh&&save.set.bld)drawMesh(u,c.mh,c.M);}
 for(const t of traffic){const r=roadAt(t.s,t.lat),d=Math.hypot(r.x-eye[0],r.z-eye[2]);if(d>Math.min(dist,depth?50:330)||behind(r.x,r.z)>60)continue;
  npcCar(u===depth3.u?depth3:main3,t,[r.x,r.y,r.z],r.yaw+(t.dir<0?Math.PI:0)-t.turn*t.dir*t.dir,{spin:t.spin,brake:t.brake,indL:t.indL,indR:t.indR,blink:game.blink,lights:save.race.time===2,slope:-Math.atan(r.slope)*t.dir,key:t},{paint:t.paint},depth,d);}
 if(player){const s=P.st,haz=game.ind===2;drawCar(u===depth3.u?depth3:main3,save.car,[s.x,P.y,s.z],s.psi,{spin:P.spin,steer:s.steer,roll:s.roll,pitch:s.pitch,slope:-Math.atan(P.slope||0),
   brake:inp.brake||inp.hand,rev:P.rev||P.v<-.5||(save.opt.hbrev&&!!inp.high),fog:save.opt.fog||game.lm>=2,alt:save.opt.alt,lm:game.lm,lights:game.lights||inp.high,high:inp.high||game.lm===4,indL:game.ind===-1||haz,indR:game.ind===1||haz,blink:game.blink,us:save.set.us,key:P},look(save.car),false,depth);}
 if(!depth&&game.on&&window.T5YAT_MP_API){for(const r of window.T5YAT_MP_API.remotes||[]){if(!r||!Number.isFinite(r.x)||!Number.isFinite(r.z))continue;const id=CARS.some(c=>c.id===r.car)?r.car:save.car;if(!MODELS[id])LD.car(id).catch(()=>{});const remoteY=Number.isFinite(r.y)?r.y:0,remoteYaw=Number.isFinite(r.psi)?r.psi:0;drawCar(main3,id,[r.x,remoteY,r.z],remoteYaw,{spin:r.spin||0,steer:0,roll:0,pitch:0,slope:-Math.atan(slopeNear(r.x,r.z,remoteYaw)),key:r,brake:r.brake,rev:false,lights:r.lights,indL:r.indL,indR:r.indR,blink:game.blink,us:false},look(id),!MODELS[id],false);}}
 if(!depth&&game.on){XTRA.draw(envNow(),eye,q);ORAN.draw(envNow(),eye);}}
// ===== واجهة آمنة لنظام اللعب الجماعي =====
window.T5YAT_MP_API={
 remotes:[],isClient:false,startRace:options=>startRace(options||{}),
 snapshot:()=>game.on&&P?{x:P.st.x,y:P.y,z:P.st.z,psi:P.st.psi,speed:P.v,car:save.car,route:save.race.track,time:save.race.time,weather:save.race.weather}:null,
 getTrafficSnapshot:()=>traffic.map(t=>({id:t.id,dir:t.dir,lane:t.lane,lat:t.lat,s:t.s,v:t.v,base:t.base,mood:t.mood,moodT:t.moodT,turn:t.turn||0,spin:t.spin||0,indL:t.indL,indR:t.indR,passed:t.passed,brake:t.brake,paint:t.paint})),
 applyTrafficSnapshot:list=>{if(Array.isArray(list))traffic=list.map(t=>({...t}));},
 getRaceConfig:()=>({track:save.race.track,time:save.race.time,weather:save.race.weather,free:save.race.free,rev:save.race.rev,real:!!save.race.real,east:+save.race.east||0}),
 setRaceConfig:c=>{if(!c||!TRACKS.some(t=>t.id===c.track))return false;save.race.track=c.track;save.race.time=Math.max(0,Math.min(2,Number(c.time)||0));save.race.weather=Math.max(0,Math.min(2,Number(c.weather)||0));for(const k of['free','rev','real','east'])if(c[k]!==undefined)save.race[k]=c[k];persist();return true;},
 getTracks:()=>TRACKS.map(t=>({id:t.id,name:t.name})),
 getNickname:()=>localStorage.getItem('t5yt_mp_nickname')||''
};
function sprite(a,p,col,al,size){a.push(p[0],p[1],p[2],col[0],col[1],col[2],al,size);}
// ميل الطريق تحت سيارة لاعب آخر (حسب اتجاهها)
function slopeNear(x,z,psi){let b=-1,bd=1e9;for(let i=Math.max(0,P.idx-150),n=Math.min(W.N-1,P.idx+150);i<n;i++){const d=(W.P[i][0]-x)**2+(W.P[i][1]-z)**2;if(d<bd){bd=d;b=i;}}
 if(b<0||bd>900)return 0;return(W.Y[b+1]-W.Y[b])/4*(Math.sin(psi)*W.T[b][0]+Math.cos(psi)*W.T[b][1]);}
function effects(cam,E,q,h,dt){
 gl.useProgram(fxP.p);gl.uniformMatrix4fv(fxP.u.VP,false,cam.VP);gl.uniform1f(fxP.u.H,h*.9);gl.enable(gl.BLEND);gl.depthMask(false);
 const tri=[],pts=[],add=[];
 for(const[a,b]of skids){const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,x=-dz/l*.13,z=dx/l*.13;for(const p of[[a[0]+x,a[1],a[2]+z],[a[0]-x,a[1],a[2]-z],[b[0]-x,b[1],b[2]-z],[a[0]+x,a[1],a[2]+z],[b[0]-x,b[1],b[2]-z],[b[0]+x,b[1],b[2]+z]])sprite(tri,p,[.03,.03,.03],.6,0);}
 // ظل تلامس ناعم تحت كل سيارة (يثبتها على الأرض حتى بدون ظلال)
 const blob=(x,y,z,yaw,sl=0)=>{if(Math.hypot(x-cam.eye[0],z-cam.eye[2])>90)return;const s=Math.sin(yaw),c=Math.cos(yaw),al=E.night?.4:.52,
   ring=(hw,hl,a)=>[[-hw,-hl],[hw,-hl],[hw,hl],[-hw,hl]].map(([u,v])=>[[x+u*c+v*s,y+.035+v*sl,z-u*s+v*c],a]),I=ring(.7,1.85,al),O=ring(1.3,2.65,0),put=(...q)=>{for(const[p,a]of q)sprite(tri,p,[0,0,0],a,0);};
  put(I[0],I[1],I[2],I[0],I[2],I[3]);for(let i=0;i<4;i++){const j=(i+1)%4;put(I[i],O[i],O[j],I[i],O[j],I[j]);}};
 for(const t of traffic){const r=roadAt(t.s,t.lat);blob(r.x,r.y,r.z,r.yaw,r.slope);}
 if(game.on&&game.cam!==4)blob(P.st.x,P.y,P.st.z,P.st.psi,P.slope||0);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);fxDraw(tri,gl.TRIANGLES);
 for(const p of parts)sprite(pts,p.p,p.col,p.a*(p.life/p.max),p.size);fxDraw(pts,gl.POINTS,true);
 // مطر
 if(E.wet){const ln=[],ex=cam.eye[0],ey=cam.eye[1],ez=cam.eye[2];for(let i=0;i<q.rain;i++){const d=drops[i];d[1]-=dt*22;if(d[1]<0){d[1]+=18;d[0]=Math.random()*50-25;d[2]=Math.random()*50-25;}
   const x=ex+d[0],y=ey-7+d[1],z=ez+d[2];sprite(ln,[x,y,z],[.75,.82,.95],.05,0);sprite(ln,[x+.04,y+.75,z],[.75,.82,.95],.42,0);}fxDraw(ln,gl.LINES);}
 // توهج الأضواء
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
 const dusk=E.night?1:E.wet?.55:.3;
 const pool=[];for(const l of save.set.lamps?W.lamps:[]){const d=Math.hypot(l.p[0]-cam.eye[0],l.p[2]-cam.eye[2]);if(d>q.dist*.7)continue;sprite(add,l.p,[1,.82,.5],.75*dusk,E.night?3:1.4);
  if(E.night&&d<140&&!W.baked){const c=[l.p[0],l.g+.07,l.p[2]],tr=[];for(let i=0;i<12;i++){const u=i/12*6.283,v=(i+1)/12*6.283;sprite(tr,c,[1,.75,.4],E.wet?.2:.28,0);sprite(tr,[c[0]+Math.cos(u)*7,c[1],c[2]+Math.sin(u)*7],[1,.75,.4],0,0);sprite(tr,[c[0]+Math.cos(v)*7,c[1],c[2]+Math.sin(v)*7],[1,.75,.4],0,0);}for(const n of tr)pool.push(n);}}
 if(pool.length)fxDraw(pool,gl.TRIANGLES);
 const carGlow=(id,pos,yaw,st,lo,slope=0,key)=>{const c=prepCar(id,lo),led=!!LEDS[id],o=key||c,f=[Math.sin(yaw),0,Math.cos(yaw)],facing=(cam.eye[0]-pos[0])*f[0]+(cam.eye[2]-pos[2])*f[2];
  // الأضواء تميل مع السيارة في الطلعة والهبطة
  const k_=1/Math.hypot(1,slope),sn=slope*k_;
  const one=([x,y,z],col,al,sz)=>{const yy=y*k_+z*sn,zz=z*k_-y*sn;sprite(add,[pos[0]+x*f[2]+zz*f[0],pos[1]+yy,pos[2]-x*f[0]+zz*f[2]],col,al,sz);},put=(a,col,al,sz)=>{for(const p of a)one(p,col,al,sz);};
  const lamp=(k,v)=>led?(v?1:0):warmUp(o,k,v);
  const fk=facing/(Math.hypot(cam.eye[0]-pos[0],cam.eye[2]-pos[2])||1);if(st.lights&&fk>.15&&!(!lo&&(game.cam===2||game.cam===4))){const k=Math.min(1,(fk-.15)*1.3);put(c.pos.head,led?[.86,.92,1]:[1,.84,.55],(st.high?.75:.35+.25*dusk)*k*(st.lm===1||st.lm===2?.35:1),st.high?.85:.55);if(st.high)put(c.pos.head,led?[.72,.84,1]:[1,.9,.68],.9*k,led?.3:.42);}
  const br=lamp('b',st.brake);
  if(facing<0&&(br>.05||st.lights))put(c.pos.tail,led?[1,.04,.05]:[1,.2,.06],Math.max((led?.9:.8)*br,st.lights?.4*dusk:0),.55+.35*br);
  if(facing<0){const rv=lamp('v',st.rev);if(rv>.05)put(c.pos.rev,led?[.9,.95,1]:[1,.86,.6],.6*rv,.45);}
  for(const[a,act]of[[c.pos.fogL,st.indL],[c.pos.fogR,st.indR]])if(facing>0&&fogOn(st,act))put(a,[1,.9,.65],.45,.5);
  for(const[a,act]of[[c.pos.indL,st.indL],[c.pos.indR,st.indR]]){if(!act){if(st.us)for(const p of a)if(p[2]>0)one(p,[1,.55,.05],.35,.3);continue;}
   if(led){const n=ledSegs();for(const p of a)if(p[3]<n)one(p,[1,.62,.02],.75,.36);}else{const v=halLevel();if(v>.05)put(a,[1,.5,.07],.9*v,.55+.3*v);}}};
 for(const t of traffic){const r=roadAt(t.s,t.lat);if(Math.hypot(r.x-cam.eye[0],r.z-cam.eye[2])<260)carGlow(t.id,[r.x,r.y,r.z],r.yaw+(t.dir<0?Math.PI:0),{lights:E.night>0||E.wet>0||t.flash,high:t.flash,brake:t.brake,indL:t.indL,indR:t.indR},true,r.slope*t.dir,t);}
 if(game.on&&window.T5YAT_MP_API)for(const r of window.T5YAT_MP_API.remotes){const id=CARS.some(c=>c.id===r.car)?r.car:save.car;carGlow(id,[r.x,r.y,r.z],r.psi,{lights:r.lights,high:r.high,brake:r.brake,indL:r.indL,indR:r.indR},!MODELS[id],slopeNear(r.x,r.z,r.psi),r);}
 if(game.on){const haz=game.ind===2;carGlow(save.car,[P.st.x,P.y,P.st.z],P.st.psi,{lights:game.lights||inp.high,high:inp.high||game.lm===4,brake:inp.brake||inp.hand,rev:P.rev||P.v<-.5||(save.opt.hbrev&&!!inp.high),indL:game.ind===-1||haz,indR:game.ind===1||haz,fog:save.opt.fog||game.lm>=2,alt:save.opt.alt,us:save.set.us,lm:game.lm},false,P.slope||0,P);
  if(P.boost){const f=[Math.sin(P.st.psi),Math.cos(P.st.psi)];for(const k of[2.3,2.55,2.8])sprite(add,[P.st.x-f[0]*k,P.y+.42,P.st.z-f[1]*k],[.3,.7,1],.8,.55);}}
 if(game.on)XTRA.lights(add);
 fxDraw(add,gl.POINTS,true);gl.disable(gl.BLEND);gl.depthMask(true);
}
let hudN=0,hudDt=0;
const screen_px=()=>{const s=window.screen,d=Math.min(window.devicePixelRatio||1,2);return s.width*s.height*d*d||1.4e6;};
const CINE=['كاميرا على الرصيف','دوران حول السيارة','من الأمام','من سيارة خلفك على اليمين','من سيارة خلفك على اليسار','من سيارة بجانبك','من سيارة أمامك','قرب العجلة'];
// الضغط مرة أخرى على «سينما» يبدل اللقطة (0 = تلقائي)
function nextShot(){game.shot=((game.shot||0)+1)%(CINE.length+1);msgs.push({t:1.8,s:'🎥 '+(game.shot?CINE[game.shot-1]:'تبديل تلقائي')});}
const shadowLast={n:0,rt:null,w:null,m:null,x:0,z:0};
function render(dt){
 const q=Q(),dpr=Math.min(window.devicePixelRatio||1,2),cw=window.innerWidth,chh=window.innerHeight;
 // سقف أمان لعدد البكسلات حتى في الشاشات الكبيرة
 // السقف يتطبق بعد كل المعاملات (Ultra ودقة الإعدادات)، باش w*h ما يفوتوش أبدا
 const maxPx=Math.min(1.4e6,screen_px());
 const k=Math.min(Math.min(1.5,Math.min(dpr,1.5)*q.scale)*save.set.res*(window.autoK||1),Math.sqrt(maxPx/(cw*chh))),w=Math.max(2,Math.floor(cw*k)),h=Math.max(2,Math.floor(chh*k));
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
 const direct=save.set.q===0;if(!direct||!RT)ensureTargets(w,h,q);const asp=w/h,garage=screen==='garage'||screen==='shop';
 let E=envNow(),cam,pos,fwd;
 if(garage){E={sun:vnorm([.3,.9,.5]),sc:[.6,.6,.58],amb:[.55,.56,.6],top:[.5,.6,.75],fog:[.2,.22,.26],night:0,wet:0,clouds:0,fogK:.2};
  const a=game.gdrag!==undefined?game.gdrag:(game.gdrag=.7);game.gdrag+=dt*.18;const d=asp<1.3?9.5:7.2;cam=camera([Math.sin(a)*d,2.5,Math.cos(a)*d],[0,-.15,0],.82,asp,120);}
 else if(!game.on){// آخر مكان لعبت فيه، وإلا مكان من القطع المبنية دائما
  const ms=P?P.s:W.journey?(W.rev?W.len-1440:1440):W.len*.45,r=roadAt(Math.max(20,Math.min(W.len-20,ms)),(W.lanes||[2.9])[0]);pos=r;const a=r.yaw+2.5+Math.sin(time*.18)*.7,shift=-1.8;
  cam=camera([r.x+Math.sin(a)*8,r.y+2,r.z+Math.cos(a)*8],[r.x+Math.cos(a)*shift,r.y+1.1,r.z-Math.sin(a)*shift],.9,asp,q.dist+200);}
 else{const s=P.st,v=Math.abs(P.v);let d=s.psi-camYaw;d=Math.atan2(Math.sin(d),Math.cos(d));camYaw+=d*Math.min(dt*6,1);
  const f=[Math.sin(camYaw),Math.cos(camYaw)],g=[Math.sin(s.psi),Math.cos(s.psi)];shake*=Math.exp(-dt*4);
  const sk=shake*.28+Math.max(0,v-38)*.0009,j=()=>(Math.random()-.5)*sk;let eye,at,fov=1.0+Math.min(v/70,1)*.16+(P.boost?.1:0);
  if(game.cam<2){const D=game.cam?11:6.2,H=game.cam?4.6:2.35;eye=[s.x-f[0]*D,P.y+H-(P.slope||0)*D,s.z-f[1]*D];at=[s.x+f[0]*5,P.y+.9+(P.slope||0)*5,s.z+f[1]*5];}
  else if(game.cam===2){eye=[s.x+g[0]*.55,P.y+1.72,s.z+g[1]*.55];at=[s.x+g[0]*8,P.y+.05+(P.slope||0)*7,s.z+g[1]*8];}
  else{const k=game.shot?game.shot-1:(time/6|0)%CINE.length,L=[f[1],-f[0]];
   // نقطة حول السيارة: a للأمام، l لليسار، h للارتفاع
   const rel=(a,l,h)=>[s.x+f[0]*a+L[0]*l,P.y+h+(P.slope||0)*a,s.z+f[1]*a+L[1]*l],sw=(n,m)=>Math.sin(time*n)*m;
   at=rel(.4,0,.8);
   if(k===0){const r=roadAt((Math.floor(P.s/90)+1)*90,11.5);eye=[r.x,r.y+2.2,r.z];fov=.6;}
   else if(k===1){const a=time*.5;eye=[s.x+Math.sin(a)*7,P.y+2.6,s.z+Math.cos(a)*7];}
   else if(k===2)eye=rel(3.5,3.2,.65);
   else if(k===3){eye=rel(-4.6+sw(.7,.5),-3.3+sw(1.1,.25),1.4+sw(2.3,.06));at=rel(1+sw(1.7,.2),0,.8+sw(3.1,.05));fov=.8;}
   else if(k===4){eye=rel(-4.6+sw(.6,.5),3.3+sw(1.3,.25),1.4+sw(2.1,.06));at=rel(1+sw(1.5,.2),0,.8+sw(2.7,.05));fov=.8;}
   else if(k===5){eye=rel(sw(.45,1.6),-5.2+sw(1.2,.15),1.4+sw(2.6,.05));at=rel(.2,0,.75);fov=.78;}
   else if(k===6){eye=rel(8+sw(.5,1),sw(.33,1.5),1.6);at=rel(0,0,.8);fov=.7;}
   else{eye=rel(.3,1.5,.42);at=rel(6,.8,.6);fov=1.1;}}
  eye=[eye[0]+j(),eye[1]+j(),eye[2]+j()];cam=CAB.active()?CAB.view(asp,Math.max(q.dist+200,W.far||0),sk):camera(eye,at,asp<1?fov*1.25:fov,asp,Math.max(q.dist+200,W.far||0),game.cam<2?1.2:.35);}
 const player=game.on,cab=!!cam.VPn;
 // ١. خريطة الظل
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);let SVP=I4();
 if(q.shadow&&save.set.shadows&&!garage){const c=player?[P.st.x+Math.sin(camYaw)*18,P.y,P.st.z+Math.cos(camYaw)*18]:[pos.x,pos.y,pos.z];
  // صورة من زوج تكفي؛ نعاودو فورا إذا تبدلت الخريطة أو قفزت الكاميرا
  const L=shadowLast,fresh=L.rt===shadowRT&&L.w===W&&Math.hypot(c[0]-L.x,c[2]-L.z)<4;L.n^=1;
  if(fresh&&L.n)SVP=L.m;else{L.rt=shadowRT;L.w=W;L.x=c[0];L.z=c[2];SVP=L.m=ortho(c,E.sun,q.detail>2?38:45);gl.bindFramebuffer(gl.FRAMEBUFFER,shadowRT.f);gl.viewport(0,0,shadowRT.n,shadowRT.n);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(depth3.p);gl.uniformMatrix4fv(depth3.u.VP,false,SVP);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);drawScene(depth3.u,c,[0,0,1],q,110,true,player);
  if(!player)drawCar(depth3,save.car,[pos.x,pos.y,pos.z],pos.yaw,{},look(save.car),false,true);gl.disable(gl.POLYGON_OFFSET_FILL);}}
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,shadowRT.t);gl.activeTexture(gl.TEXTURE0);
 // ٢. المشهد
 const sky=cm=>{
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.useProgram(skyP.p);gl.bindVertexArray(null);const u=skyP.u;
  gl.uniform3fv(u.fwd,cm.fwd);gl.uniform3fv(u.rgt,cm.rgt);gl.uniform3fv(u.up,cm.up);gl.uniform3fv(u.skyTop,E.top);gl.uniform3fv(u.fogc,E.fog);gl.uniform3fv(u.sunDir,E.sun);gl.uniform3fv(u.sunCol,E.sc);
  gl.uniform1f(u.clouds,E.clouds);gl.uniform1f(u.night,E.night);gl.uniform1f(u.time,time);gl.uniform1f(u.detail,q.detail);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);gl.depthMask(true);
 };
 const scene=(cm,mirror)=>{
  const sq=mirror?MIRQ[save.set.q]:q;gl.enable(gl.DEPTH_TEST);setScene(main3.u,E,sq,!mirror&&!garage);const m=main3.u;gl.uniformMatrix4fv(m.VP,false,cm.VP);gl.uniformMatrix4fv(m.SVP,false,SVP);gl.uniform3fv(m.eye,cm.eye);
  let hp=0;if(player&&save.set.beam&&(game.lm>=3||inp.high)){const s=P.st,g=[Math.sin(s.psi),Math.cos(s.psi)];hp=(E.night?1:E.wet?.4:.18)*(inp.high||game.lm===4?1.9:1);
   gl.uniform3fv(m.hlPos,[s.x+g[0]*1.6,P.y+1,s.z+g[1]*1.6]);gl.uniform3fv(m.hlDir,vnorm([g[0],-.09+(P.slope||0),g[1]]));gl.uniform1f(m.hlRange,inp.high?120:55);}
  gl.uniform1f(m.hlPow,hp);
  if(garage){drawMesh(m,garageMesh());drawCar(main3,gCar,[0,.1,0],0,{},look(gCar),false,false);sky(cm);return;}
  drawScene(m,cm.eye,cm.fwd,sq,mirror?70:q.dist,false,player&&!mirror&&!cab);
  if(!player)drawCar(main3,save.car,[pos.x,pos.y,pos.z],pos.yaw,{lights:E.night>0},look(save.car),false,false);sky(cm);};
 rimColor=RIMS[carState(garage?gCar:save.car).rim]||RIMS[1];
 const out=direct?null:RT.ms;gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.viewport(0,0,w,h);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(cab){ // المرايا أولا (في نسيجها)، ثم المقصورة أمام كل شيء، ثم العالم خلفها
  if(save.set.mirrors)CAB.mirrors((m,own)=>{scene(m,true);if(own){gl.useProgram(main3.p);drawCar(main3,save.car,[P.st.x,P.y,P.st.z],P.st.psi,{spin:P.spin,steer:P.st.steer,slope:-Math.atan(P.slope||0)},look(save.car),false,false);}});
  gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);setScene(main3.u,E,q,false);gl.depthRange(0,.08);CAB.draw(cam,E.night>0,dt);gl.depthRange(.08,1);}
 scene(cam);if(!garage)effects(cam,E,q,h,dt);gl.depthRange(0,1);
 // ٣. المرايا: الوسطى في كل الكاميرات، والجانبيتان في الكاميرا الأمامية
 if(player&&!cab&&!game.ghost&&save.set.mirrors)for(const[fx,fy,fw,fh,side]of mirrorRects(cw,chh)){const s=P.st,g=[Math.sin(s.psi),Math.cos(s.psi)],mw=w*fw/cw|0,mh=h*fh/chh|0,mx=w*fx/cw|0,my=h-mh-(h*fy/chh|0),o=side*1.1;
  const ex=s.x-g[0]*.3-g[1]*o,ez=s.z-g[1]*.3+g[0]*o,py=P.y+(side?1.25:1.75);
  const m=camera([ex,py,ez],[ex-g[0]*20-g[1]*side*4,py-.95-(P.slope||0)*20,ez-g[1]*20+g[0]*side*4],side?.5:.42,mw/mh,500,1);for(const i of[0,4,8,12])m.VP[i]*=-1;m.rgt=m.rgt.map(v=>-v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.viewport(mx,my,mw,mh);gl.enable(gl.SCISSOR_TEST);gl.scissor(mx,my,mw,mh);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);scene(m,true);
  if(side){gl.useProgram(main3.p);drawCar(main3,save.car,[s.x,P.y,s.z],s.psi,{spin:P.spin,steer:s.steer,slope:-Math.atan(P.slope||0)},look(save.car),false,false);}gl.disable(gl.SCISSOR_TEST);}
 if(!direct)postProcess(save.set.bloom?q:{...q,bloom:0});
 // اللوحة شفافة (فيديو الطابلو خلفها): نثبتو الشفافية على 1 ثم نفتحو الشاشة وحدها
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.colorMask(false,false,false,true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.colorMask(true,true,true,true);
 PHONE.capture();
 if(cab&&PHONE.S.hole){gl.useProgram(main3.p);setScene(main3.u,E,q,false);CAB.punch(cam,E.night>0);}
 hudDt+=dt;if(++hudN%2||game.paused||!game.on){overlay(cam,E,q,hudDt,cw,chh,dpr);hudDt=0;}
}
// أماكن المرايا بالبكسل على الشاشة: [س، ص، عرض، ارتفاع، الجهة]
function mirrorRects(w,h){const U=Math.min(h/100,w*.0056),mw=U*52,mh=U*14,r=[[(w-mw)/2,U*11,mw,mh,0]];
 if(game.cam===2){r.push([U*2,U*47,U*23,U*11.5,-1],[w-U*42,U*33,U*23,U*13,1]);}return r;}
// ===== العدادات والقطرات على الشاشة =====
function overlay(cam,E,q,dt,w,h,dpr){
 if(h2d.width!==(w*dpr|0)||h2d.height!==(h*dpr|0)){h2d.width=w*dpr|0;h2d.height=h*dpr|0;}
 const g=g2;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 if(!game.on)return;const U=Math.min(h/100,w*.0056);
 drawRainScreen(g,w,h,dt,E.wet>0&&!game.paused,Math.abs(P.v));
 if(window.T5YAT_MP_API?.mp&&window.T5YAT_MP_API.snapshot()){
  const project=(x,y,z)=>{const m=cam.VP,cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cz=m[2]*x+m[6]*y+m[10]*z+m[14],cw=m[3]*x+m[7]*y+m[11]*z+m[15];if(cw<=.1||cz< -cw||cz>cw)return null;const px=(cx/cw*.5+.5)*w,py=(1-(cy/cw*.5+.5))*h;return px>=0&&px<=w&&py>=0&&py<=h?{x:px,y:py}:null;};
  const tags=[{x:P.st.x,y:P.y,z:P.st.z,name:window.T5YAT_MP_API.getNickname()},...(window.T5YAT_MP_API.remotes||[])];
  g.save();g.textAlign='center';g.textBaseline='middle';g.font='bold 14px system-ui,sans-serif';
  for(const p of tags){if(!p.name)continue;const q=project(p.x,(Number(p.y)||0)+2.35,p.z);if(!q)continue;const label=String(p.name).slice(0,16),tw=g.measureText(label).width+18;g.fillStyle='rgba(5,12,24,.82)';g.beginPath();g.roundRect(q.x-tw/2,q.y-12,tw,24,8);g.fill();g.lineWidth=2;g.strokeStyle='rgba(255,177,59,.8)';g.stroke();g.fillStyle='#fff';g.fillText(label,q.x,q.y);}
  g.restore();
 }
 if(game.ghost)return;g.textAlign='center';g.textBaseline='middle';
 const text=(s,x,y,sz,col,b=true)=>{g.font=`${b?'800 ':''}${sz}px system-ui,sans-serif`;g.fillStyle=col;g.fillText(s,x,y);};
 if(!(game.cam===4&&cam.VPn)){
 // العداد
 const cx=U*19,cy=U*19,R=U*16,a0=Math.PI*.75,a1=Math.PI*2.25;
 g.fillStyle='rgba(10,18,32,.78)';g.beginPath();g.arc(cx,cy,R+U,0,7);g.fill();g.lineWidth=U*1.3;
 g.strokeStyle='#2b3c58';g.beginPath();g.arc(cx,cy,R-U,a0,a1);g.stroke();
 const rp=Math.min(P.rpm/9000,1);g.strokeStyle=P.rpm>6000?'#ff4b3a':'#3fc6ff';g.beginPath();g.arc(cx,cy,R-U,a0,a0+(a1-a0)*rp);g.stroke();
 for(let i=0;i<=9;i++){const a=a0+(a1-a0)*i/9;text(i,cx+Math.cos(a)*(R-U*4),cy+Math.sin(a)*(R-U*4),U*2.4,i>6?'#ff6b5a':'#cfe');}
 const na=a0+(a1-a0)*rp;g.strokeStyle='#ff5436';g.lineWidth=U*.6;g.beginPath();g.moveTo(cx+Math.cos(na)*R*.55,cy+Math.sin(na)*R*.55);g.lineTo(cx+Math.cos(na)*(R-U),cy+Math.sin(na)*(R-U));g.stroke();
 text(Math.round(Math.abs(P.v)*3.6),cx,cy-U,U*8,'#fff');text('km/h',cx,cy+U*4.5,U*2.3,'#9ab',false);text(P.rev||P.v<-.5?'R':P.gear,cx,cy+U*10,U*5,'#ffb13b');
 }
 const st=carState(save.car),bar=(y,v,col,l)=>{g.fillStyle='rgba(10,18,32,.75)';g.fillRect(U*4,y,U*30,U*2.2);g.fillStyle=col;g.fillRect(U*4,y,U*30*Math.min(1,v),U*2.2);text(l,U*19,y+U*1.15,U*1.9,'#fff');};
 if(P.temp>.72)bar(U*47,P.temp,'#d8432f','حرارة المحرك');
 if(P.st.drift>11&&Math.abs(P.v)>7)text(`DRIFT ${P.st.drift|0}°`,w/2,h*.3,U*5,'#ffcf5a');
 // الوقت والنقاط والتقدم
 const tx=w/2,ty=U*2;g.fillStyle='rgba(10,18,32,.75)';g.fillRect(tx-U*17,ty,U*34,U*7);text(clock(P.time),tx-U*7,ty+U*3.5,U*4,'#fff');text('★ '+fmt(P.score),tx+U*9,ty+U*3.5,U*3.2,'#ffb13b');
 if(W.info.loop)text((P.dist/1000).toFixed(1)+' كم',tx,ty+U*25.500,U*2.8,'#fff');else{g.fillStyle='#ffffff30';g.fillRect(tx-U*17,ty+U*7,U*34,U*.8);g.fillStyle='#ffb13b';g.fillRect(tx-U*17,ty+U*7,U*34*P.s/W.len,U*.8);}
 for(const[x,y,mw,mh,side]of save.set.mirrors&&!(game.cam===4&&cam.VPn)?mirrorRects(w,h):[]){g.strokeStyle='#0c0e13';g.lineWidth=U*1.5;g.beginPath();g.roundRect(x,y,mw,mh,U*(side?4:2.5));g.stroke();g.strokeStyle='#8fa6c9';g.lineWidth=U*.25;g.stroke();}
 // الخريطة الصغيرة
 const M=U*25,mx=w-M-U*2,my=U*2,sc=M/420,s=P.st;g.save();g.beginPath();g.roundRect(mx,my,M,M*.96,U*2);g.fillStyle='rgba(14,24,40,.85)';g.fill();g.clip();
 g.translate(mx+M/2,my+M*.62);g.rotate(-s.psi);g.scale(-sc,sc);g.translate(-s.x,-s.z);g.lineCap=g.lineJoin='round';
 g.strokeStyle='#ffc457';g.lineWidth=22;g.beginPath();if(W.town){g.lineWidth=9;for(const[x,z,x2,z2]of TOWN.around(s.x,s.z)){g.moveTo(x,z);g.lineTo(x2,z2);}}else for(let i=Math.max(0,P.idx-70);i<Math.min(W.N,P.idx+130);i+=3){const p=W.P[i];g.lineTo(p[0],p[1]);}g.stroke();
 for(const t of traffic){const r=roadAt(t.s,t.lat);g.fillStyle=t.dir>0?'#fff':'#ff6b5a';g.beginPath();g.arc(r.x,r.z,9,0,7);g.fill();}g.restore();
 g.fillStyle='#3fc6ff';g.beginPath();g.moveTo(mx+M/2,my+M*.56);g.lineTo(mx+M/2-U*1.6,my+M*.67);g.lineTo(mx+M/2+U*1.6,my+M*.67);g.fill();
 text('الخريطة',mx+M/2,my+U*2.4,U*2.6,'#fff');
 // رسائل السيارات والتخياط
 for(const t of traffic){if(!t.msg||t.moodT<=0||t.dir<0)continue;const r=roadAt(t.s,t.lat),p=[r.x,r.y+2.4,r.z,1],m=cam.VP,o=[0,1,2,3].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
  if(o[3]<2)continue;const x=(o[0]/o[3]+1)/2*w,y=(1-o[1]/o[3])/2*h;g.font=`800 ${U*3}px system-ui`;const tw=g.measureText(t.msg).width+U*4;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(x-tw/2,y-U*3,tw,U*6);text(t.msg,x,y,U*3,'#fff');}
 msgs=msgs.filter(m=>(m.t-=dt)>0);msgs.slice(-3).forEach((m,i)=>text(m.s,w/2,h*.38+i*U*6,U*5,'#7dffb0'));
}
// ===== التحكم =====
function askTilt(){const D=window.DeviceOrientationEvent;if(D&&D.requestPermission)D.requestPermission().catch(()=>{});}
addEventListener('deviceorientation',e=>{const a=(screen_angle()+360)%360,v=a===90?e.beta:a===270?-e.beta:e.gamma;if(v!=null)game.tilt=Math.abs(v)<3?0:Math.max(-1,Math.min(1,v/28));});
const screen_angle=()=>(window.screen.orientation&&window.screen.orientation.angle)||window.orientation||0;
document.querySelectorAll('#hud [data-k]').forEach(b=>{const k=b.dataset.k,up=e=>{if(e.pointerType==='touch')return;inp[k]=0;if(k!=='nitro')b.classList.remove('on');else b.classList.remove('on');};
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType==='touch')return;AU.init();if(k==='high'&&P){game.flash=1;flashTraffic(P);AU.tone(1500,.06,.05);}if(k==='horn'&&P){flashTraffic(P);}inp[k]=1;b.classList.add('on');});
 for(const t of['pointerup','pointercancel','pointerleave','lostpointercapture'])b.addEventListener(t,up);b.addEventListener('contextmenu',e=>e.preventDefault());});
const tap=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();AU.init();f(e);});
const setInd=v=>game.ind=game.ind===v?0:v;
tap('#indL',()=>setInd(-1));tap('#indR',()=>setInd(1));tap('#haz',()=>setInd(2));
tap('#lights',()=>{game.lm=(game.lm+1)%5;game.lights=game.lm>0;$('#lights').classList.toggle('on',game.lights);msgs.push({t:1.2,s:['الأضواء طافية','أضواء LED','الأونتيبريار','النور الخافت','النور العالي'][game.lm]});});
tap('#wiper',()=>{WIPE.on=!WIPE.on;$('#wiper').classList.toggle('on',WIPE.on);});
tap('#us',()=>{save.set.us=!save.set.us;persist();applySettings();});
function markGear(){const rev=P&&P.rev;$('#dr').innerHTML=rev?'<b>R</b><small>رجوع</small>':'<b>D</b><small>أمام</small>';$('#dr').classList.toggle('on',!!rev);
 $('#am').innerHTML=save.set.gearbox==='manual'?'M<small>يدوي</small>':'A<small>آلي</small>';}
tap('#dr',()=>{if(!P)return;if(Math.abs(P.v)>2){msgs.push({t:1.6,s:'توقّف أولًا لتغيير الاتجاه'});return;}P.rev=!P.rev;markGear();});
tap('#am',()=>{save.set.gearbox=save.set.gearbox==='manual'?'auto':'manual';if(P)P.man=Math.max(1,P.gear);persist();applySettings();});
tap('#up',()=>{if(P&&P.man<6){P.man++;AU.burst(900,.2,.12);}});tap('#dn',()=>{if(P&&P.man>1){P.man--;AU.burst(600,.25,.15);}});
tap('#pausebtn',()=>pause());
tap('#eye',e=>{e.stopPropagation();hideHud(e.clientX,e.clientY);});
function hideHud(x,y){game.ghost=true;hideAt=[x,y];lastTap=0;$('#extra').hidden=true;$('#hud').classList.add('ghost');msgs=[{t:2.5,s:''}];}
tap('#dots',()=>$('#extra').hidden=!$('#extra').hidden);
document.querySelectorAll('[data-cam]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();if(game.cam===3&&+b.dataset.cam===3&&game.on)nextShot();game.cam=+b.dataset.cam;markCam();}));
function markCam(){document.querySelectorAll('[data-cam]').forEach(b=>b.classList.toggle('on',+b.dataset.cam===game.cam));}
let hideAt=null,lastTap=0;
document.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();$('#extra').hidden=true;const x=b.dataset.x;
 if(x==='hide')hideHud(e.clientX,e.clientY);
 if(x==='pause')pause();
 if(x==='reset'){const r=roadAt(P.s,2.9),s=P.st;s.x=r.x;s.z=r.z;s.psi=r.yaw;s.vx=s.vz=s.r=0;}}));
addEventListener('pointerdown',e=>{if(!game.ghost||!hideAt)return;if(Math.hypot(e.clientX-hideAt[0],e.clientY-hideAt[1])>75){lastTap=0;return;}
 const now=performance.now();if(now-lastTap<500){game.ghost=false;$('#hud').classList.remove('ghost');lastTap=0;}else lastTap=now;},true);
function pause(){if(!game.on)return;game.paused=true;for(const k in inp)inp[k]=0;show('pause');$('#hud').hidden=true;const b=(at,ic,ar,en)=>`<button ${at}><i>${ic}</i>${ar}<small>${en}</small></button>`;
 scr.innerHTML=`<div class="pz"><div><h3>⏸ اللعبة متوقفة مؤقتًا</h3><div class="g">${b('data-resume','▶','استئناف اللعب','Resume')+b('data-start','↻','إعادة المحاولة','Restart')+b('data-go="settings"','⚙','الإعدادات','Settings')+b('data-go="settings" data-ctl','🎮','التحكم','Controls')+b('data-go="main"','🏠','العودة للقائمة','Main Menu')+b('data-unstick','🛣','أعدني للطريق','Reset car')}</div></div></div>`;}
// العودة من الإعدادات أثناء السباق ترجع لشاشة الإيقاف
function backToPause(){applySettings();pause();}
// المقود الدائري
{const el=$('#wheel');let a0=null,rot=0;const ang=e=>{const r=el.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2);};
 el.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType==='touch')return;el.setPointerCapture(e.pointerId);a0=ang(e);});
 el.addEventListener('pointermove',e=>{if(a0===null)return;const n=ang(e);let d=n-a0;a0=n;d=Math.atan2(Math.sin(d),Math.cos(d));rot=Math.max(-7.85,Math.min(7.85,rot+d));game.wheel=rot/7.85;el.style.transform=`rotate(${rot}rad)`;});
 for(const t of['pointerup','pointercancel'])el.addEventListener(t,e=>{if(e.pointerType==='touch')return;a0=null;rot=0;game.wheel=0;el.style.transform='';});}
const KEYS={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',ArrowDown:'brake',' ':'hand',a:'left',d:'right',w:'gas',s:'brake',h:'high',n:'nitro',g:'horn'};
addEventListener('keydown',e=>{const k=KEYS[e.key];if(k){if((k==='high'||k==='horn')&&!e.repeat&&game.on)flashTraffic(P);inp[k]=1;e.preventDefault();}
 if(!game.on||e.repeat)return;if(e.key==='c'){game.cam=(game.cam+1)%5;markCam();}if(e.key==='Escape')pause();});
addEventListener('keyup',e=>{if(KEYS[e.key])inp[KEYS[e.key]]=0;});
addEventListener('blur',()=>{for(const k in inp)inp[k]=0;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(game.on&&!game.paused)pause();persist();AU.ctx&&AU.ctx.suspend();}else AU.ctx&&AU.ctx.resume();});
window.androidBack=()=>{if(game.on&&screen==='settings'){backToPause();return true;}if(game.on&&!game.paused){pause();return true;}if(screen!=='main'){if(game.on)endRace();show('main');return true;}return false;};
// تدوير المشهد في المرآب بالأصبع
{let lx=null;cv.addEventListener('pointerdown',e=>lx=e.clientX);cv.addEventListener('pointermove',e=>{if(lx!==null&&(screen==='garage'||screen==='shop')){game.gdrag-=(e.clientX-lx)*.01;lx=e.clientX;}});addEventListener('pointerup',()=>lx=null);}
$('#norot').onclick=()=>$('#rotate').classList.add('off');
let last=0,acc=0,blinkT=0,tickState=false;
function frame(now){requestAnimationFrame(frame);
 // في التوقف والقوائم نرسمو أقل باش ما يسخنش الهاتف
 if(now-last<1000/(!game.on?Math.min(30,save.set.fps):game.paused?10:save.set.fps)-3)return;const dt=Math.min((now-last)/1000||.016,.05);last=now;time+=dt;
 blinkT+=dt;game.bp=blinkT%.72;game.blink=game.bp<.38;
 if(game.on&&!game.paused){const n=Math.max(1,Math.ceil(dt*120-.25));for(let i=0;i<n&&game.on;i++)sim(dt/n);}
 if(game.on||screen==='garage'||screen==='shop'||(W&&game.menu3d)){render(dt);const im=$('#poster');if(im)im.remove();}
 if(game.on){if(game.ind&&game.blink!==tickState)AU.tone(game.blink?900:650,.05,.03);tickState=game.blink;
  $('#indL').classList.toggle('blink',(game.ind===-1||game.ind===2)&&game.blink);$('#indR').classList.toggle('blink',(game.ind===1||game.ind===2)&&game.blink);$('#haz').classList.toggle('blink',game.ind===2&&game.blink);}
 const live=game.on&&!game.paused,c=live?P.car:null;
 AU.update({sfx:save.set.sfx,music:save.set.music,on:live,rpm:live?P.rpm:900,cyl:c?c.cyl||(c.id==='rs3'?5:4):4,pitch:c?c.pitch:1,load:live&&inp.gas?1:.15,turbo:live&&save.set.turbo&&(carState(save.car).turbo||/RS|Golf R/.test(c.name)),
  skid:live?P.skid:0,speed:live?Math.abs(P.v):0,rain:save.race.weather===2&&live,horn:live&&inp.horn});
}
applySettings();markCam();
addEventListener('load',()=>{if(!TRACKDATA[save.race.track])save.race.track='arc';setTimeout(()=>{show('main');$('#load').hidden=true;requestAnimationFrame(frame);},60);});
window.claude?.hot?.snapshot(()=>({screen}));
