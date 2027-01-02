// ===== فيزياء السياقة =====
const G=9.81;
// شخصية القيادة لكل سيارة: زاوية المقود، سرعة الاستجابة، التماسك الجانبي (g)، ثقل المقود مع السرعة، مساعدة المنعطف، ميلان الهيكل
const HANDLING={
 picanto:{lock:.66,turn:10.0,lat:1.12,v0:22,assist:.70,lean:1.4},
 doblo: {lock:.50,turn:3.8, lat:.90, v0:19,assist:.65,lean:2.2},
 accent: {lock:0.6,turn:7.6,lat:0.95,v0:23,assist:0.75,lean:1.5},
 passatb5: {lock:0.52,turn:5.8,lat:1.1,v0:25,assist:0.82,lean:1.1},
 patrol: {lock:0.46,turn:3.4,lat:0.9,v0:19,assist:0.6,lean:2.4},
 passatb8: {lock:0.54,turn:6.4,lat:1.32,v0:30,assist:0.9,lean:0.75},
 zr1: {lock:0.58,turn:9.4,lat:1.55,v0:30,assist:0.7,lean:0.5},
 lc500: {lock:0.55,turn:7.6,lat:1.45,v0:30,assist:0.88,lean:0.6},
 g63: {lock:0.48,turn:4.6,lat:1.1,v0:22,assist:0.68,lean:2.1},
 aventador: {lock:0.58,turn:9.8,lat:1.72,v0:33,assist:0.88,lean:0.35},
 ibiza: {lock:0.58,turn:7.6,lat:1.28,v0:28,assist:0.9,lean:0.9},
 leon: {lock:0.57,turn:7.8,lat:1.42,v0:31,assist:0.9,lean:0.7},
 coolray: {lock:0.54,turn:6.6,lat:1.25,v0:28,assist:0.82,lean:1.2},
 polo:  {lock:.56,turn:7.0, lat:1.18,v0:26,assist:.85,lean:1.0},
 logan: {lock:.48,turn:3.6, lat:.84, v0:19,assist:.60,lean:2.4},
 duster:{lock:.50,turn:3.3, lat:.92, v0:18,assist:.65,lean:2.2},
 p208:  {lock:.68,turn:11,  lat:1.28,v0:30,assist:.85,lean:.9},
 megane:{lock:.50,turn:5.0, lat:1.20,v0:23,assist:.80,lean:1.1},
 golf6: {lock:.57,turn:7.6, lat:1.44,v0:30,assist:.90,lean:.68},
 golf7: {lock:.57,turn:7.5, lat:1.42,v0:30,assist:.90,lean:.7},
 clio:  {lock:.72,turn:13,  lat:1.52,v0:36,assist:.75,lean:1.1},
 a6:    {lock:.42,turn:3.4, lat:1.34,v0:21,assist:.95,lean:.55},
 golfr: {lock:.60,turn:9.0, lat:1.66,v0:36,assist:.95,lean:.5},
 rs3:   {lock:.63,turn:10.5,lat:1.72,v0:38,assist:.88,lean:.45},
 hilux: {lock:.48,turn:3.2, lat:.90, v0:18,assist:.65,lean:2.1},
 master:{lock:.46,turn:2.7, lat:.74, v0:17,assist:.60,lean:2.8},
 octavia:{lock:.50,turn:6.2,lat:1.34,v0:28,assist:.95,lean:.7},
 tiguan:{lock:.50,turn:4.8, lat:1.18,v0:25,assist:.90,lean:1.4},
 e50:   {lock:.55,turn:5.4, lat:1.30,v0:27,assist:.70,lean:1.3},
 elantra:{lock:.65,turn:11.5,lat:1.68,v0:39,assist:.90,lean:.5}};
function tune(c){ Object.assign(c,HANDLING[c.id]); // نحسب ثوابت كل سيارة من مواصفاتها
  const P=c.hp*745.7*.85, v100=27.78, vm=c.vmax/3.6;
  c.P=P; c.k=Math.max((P/vm-.013*c.kg*G)/(vm*vm),.2);
  // معامل الإقلاع: نلقاوه بالمحاكاة حتى يطابق وقت 0-100
  let lo=1,hi=14;
  for(let n=0;n<30;n++){const a=(lo+hi)/2;let v=0,t=0;while(v<v100&&t<60){v+=accel(c,v,a)*.02;t+=.02;} if(t>c.z100)lo=a;else hi=a;}
  c.a0=(lo+hi)/2;
}
function accel(c,v,a0){return Math.min(a0,c.P/(c.kg*Math.max(v,3)))-c.k*v*v/c.kg-.013*G;}
function newState(){return{x:0,z:0,psi:0,vx:0,vz:0,r:0,steer:0,drift:0,roll:0,pitch:0,rev:false};}
// inp: {steer:-1..1 (+ يمين), gas, brake, hand}  env: {wet, off}
function step(c,s,inp,env,dt){
  const fx=Math.sin(s.psi), fz=Math.cos(s.psi), rx=-fz, rz=fx;      // أمام / يمين
  let vf=s.vx*fx+s.vz*fz, vl=s.vx*rx+s.vz*rz; const v=Math.abs(vf);
  let surf=env.wet?.68:1; if(env.off) surf*=c.rough?.85:.55;
  const mu=c.grip*surf*G;
  s.steer+=(inp.steer-s.steer)*Math.min(dt*c.turn*(inp.steer===0?1.6:1),1);
  // المحرك والفرامل
  let a=0;
  if(inp.rev){ if(inp.gas&&vf>-9) a-=3.2; else a-=Math.sign(vf)*(v>.3?.6:0); }
  else if(inp.gas&&!inp.brake) a+=(env.power===undefined?1:env.power)*Math.min(accel(c,Math.max(vf,0),c.a0),mu*(c.drive=='A'?1.1:c.drive=='R'?.85:.75));
  else a-=c.k*vf*v/c.kg+Math.sign(vf)*(v>.3?.35:0);
  if(inp.brake&&v>.05){ a-=Math.sign(vf)*Math.min(c.brake*1.45*surf*G,v/dt); } // مكابح أقوى
  if(inp.hand&&v>.5) a-=Math.sign(vf)*3.2*surf;
  if(env.off) a-=Math.sign(vf)*(c.rough?.4:2.2)*Math.min(v/8,1);
  const before=vf; vf+=a*dt; if((!inp.gas||inp.brake)&&before*vf<0) vf=0;
  // الدوران: زاوية المقود تنقص مع السرعة، والتماسك يحدد أقصى دوران
  const delta=s.steer*c.lock/(1+v/(c.v0*1.5));
  let want=vf*Math.tan(delta)/2.55, lim=c.lat*1.2*surf*G/Math.max(v,4);
  // نقل الوزن: الفرامل ترمي الثقل على العجلات الأمامية فتدور أكثر، ورفع الرجل يعاون
  lim*=inp.brake?1.3:!inp.gas?1.12:1;
  if(!inp.hand) want+=(env.curve||0)*c.assist;                        // المساعدة في المنعطفات
  if(c.drive=='F'&&inp.gas) lim*=1-.14*Math.min(v/20,1);             // انحراف أمامي (understeer)
  let rear=1.0+c.stab*.5;                                            // تماسك المؤخرة
  const hard=Math.abs(s.steer)>.6&&v>16;
  if(hard&&!inp.gas){rear-=(1-c.stab)*.75; lim*=1+(1-c.stab)*.35;}   // المؤخرة تخف كي ترفع رجلك
  if(hard&&inp.brake){rear-=(1-c.stab)*.2;}
  if(c.drive=='R'&&inp.gas&&Math.abs(s.steer)>.45&&v>5&&v<30){rear-=.62;want*=1.22;}  // الدفع الخلفي: المؤخرة تنزلق مع الدعس
  if(inp.hand){rear=.22+c.stab*.1; lim*=1.8; want*=1.6;}
  want=Math.max(-lim,Math.min(lim,want));
  s.r+=(want-s.r)*Math.min(dt*c.turn*(inp.hand?.7:1),1);
  const vx=fx*vf+rx*vl, vz=fz*vf+rz*vl;
  s.psi-=s.r*dt;                                                     // r موجب = يمين
  const nfx=Math.sin(s.psi), nfz=Math.cos(s.psi), nrx=-nfz, nrz=nfx;
  let f=vx*nfx+vz*nfz, l=vx*nrx+vz*nrz;
  const cut=mu*rear*dt; l=Math.abs(l)<=cut?0:l-Math.sign(l)*cut;     // العجلات تقاوم الانزلاق الجانبي
  l*=Math.exp(-dt*(.3+c.stab));
  s.vx=nfx*f+nrx*l; s.vz=nfz*f+nrz*l; s.x+=s.vx*dt; s.z+=s.vz*dt;
  s.drift=Math.atan2(Math.abs(l),Math.max(Math.abs(f),3))*57.3;
  const soft=c.bump!==undefined?c.bump:(1-c.stab);
  s.roll+=(Math.max(-.13,Math.min(.13,-s.r*f*.0032*c.lean))-s.roll)*Math.min(dt*5,1);
  s.pitch+=(-a*.003*(.5+soft)-s.pitch)*Math.min(dt*6,1);
  s.speed=f;
}
CARS.forEach(tune);
