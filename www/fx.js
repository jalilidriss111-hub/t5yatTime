'use strict';
// ===== الأصوات =====
const AU={ctx:null,
 init(){if(this.ctx){this.ctx.resume();return;}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const a=this.ctx=new C();
  this.sfx=a.createGain();this.mus=a.createGain();this.sfx.connect(a.destination);this.mus.connect(a.destination);
  const osc=(type,dest)=>{const o=a.createOscillator(),g=a.createGain();o.type=type;g.gain.value=0;o.connect(g);g.connect(dest);o.start();return{o,g};};
  this.lp=a.createBiquadFilter();this.lp.type='lowpass';this.lp.connect(this.sfx);
  this.e1=osc('sawtooth',this.lp);this.e2=osc('square',this.lp);this.e3=osc('sawtooth',this.lp);this.turbo=osc('sine',this.sfx);this.horn1=osc('square',this.sfx);this.horn2=osc('square',this.sfx);
  this.horn1.o.frequency.value=392;this.horn2.o.frequency.value=494;
  const n=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noiseBuf=n;
  const loop=(type,freq,q)=>{const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=n;s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.value=0;s.connect(f);f.connect(g);g.connect(this.sfx);s.start();return g;};
  this.screech=loop('bandpass',1900,6);this.rain=loop('highpass',2600,.5);this.wind=loop('lowpass',420,.7);this.step=0;
  setInterval(()=>this.music(),210);},
 set(p,v){p.setTargetAtTime(v,this.ctx.currentTime,.04);},
 update(s){if(!this.ctx)return;this.set(this.sfx.gain,s.sfx);this.set(this.mus.gain,s.music*.5);
  const f=s.rpm/60*s.cyl/2*(s.pitch||1);this.set(this.e1.o.frequency,f);this.set(this.e2.o.frequency,f/2);this.set(this.e3.o.frequency,f*1.508);this.set(this.lp.frequency,350+s.rpm*.22+s.load*900);
  const v=s.on?(.035+s.load*.055):0;this.set(this.e1.g.gain,v);this.set(this.e2.g.gain,v*.8);this.set(this.e3.g.gain,v*.35*(s.rpm/7000));
  this.set(this.turbo.o.frequency,1500+s.rpm*.55);this.set(this.turbo.g.gain,s.on&&s.turbo?s.load*s.rpm/7000*.035:0);
  this.set(this.screech.gain,s.on?Math.min(s.skid,1)*.22:0);this.set(this.rain.gain,s.rain?.09:0);this.set(this.wind.gain,s.on?Math.min(s.speed/70,1)*.25:0);
  this.set(this.horn1.g.gain,s.horn?.09:0);this.set(this.horn2.g.gain,s.horn?.09:0);},
 burst(freq,vol,dur,type){if(!this.ctx)return;const a=this.ctx,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.noiseBuf;f.type=type||'lowpass';f.frequency.value=freq;
  g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);s.connect(f);f.connect(g);g.connect(this.sfx);s.start();s.stop(a.currentTime+dur);},
 tone(freq,vol,dur,dest,type){const a=this.ctx;if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.value=freq;g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(g);g.connect(dest||this.sfx);o.start();o.stop(a.currentTime+dur);},
 music(){if(!this.ctx||this.mus.gain.value<.01)return;const i=this.step++%32,bass=[55,55,65.4,49][(i/8)|0];
  if(i%4===0)this.tone(bass*2,.12,.3,this.mus,'sawtooth');if(i%2===1)this.tone([440,523,587,659,784][(i*3+((i/8)|0))%5],.03,.18,this.mus,'triangle');if(i%4===2)this.tone(90,.16,.09,this.mus,'sine');}
};
// ===== الجزيئات: دخان، شرارات، آثار العجلات =====
const parts=[];const skids=[];
function puff(p,v,col,a,size,life,grow){if(parts.length<700)parts.push({p:p.slice(),v,col,a,size,life,max:life,grow});}
function updateParts(dt){for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.life-=dt;if(q.life<=0){parts.splice(i,1);continue;}
 for(let k=0;k<3;k++)q.p[k]+=q.v[k]*dt;q.size+=q.grow*dt;if(q.grow<0)q.v[1]-=9*dt;}}
function addSkid(a,b){skids.push([a,b]);if(skids.length>420)skids.shift();}
const fxBuf=gl.createBuffer(),fxVao=gl.createVertexArray();
gl.bindVertexArray(fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,fxBuf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,1,gl.FLOAT,false,32,28);gl.bindVertexArray(null);
function fxDraw(data,mode,round){if(!data.length)return;gl.bindVertexArray(fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,fxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STREAM_DRAW);gl.uniform1f(fxP.u.round_,round?1:0);gl.drawArrays(mode,0,data.length/8);}
// مطر ينزل في العالم
const drops=Array.from({length:2000},()=>[Math.random()*50-25,Math.random()*18,Math.random()*50-25]);
// ===== قطرات على الشاشة والمساحات =====
const WIPE={on:false,phase:0};const screenDrops=[];
// قطرة جاهزة نرسمها مرة واحدة ثم ننسخها (أسرع على الهاتف)
const DROP=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
 const fill=g.createRadialGradient(48,40,6,48,48,44);fill.addColorStop(0,'rgba(215,232,250,.16)');fill.addColorStop(.62,'rgba(150,180,215,.30)');fill.addColorStop(.88,'rgba(25,42,66,.62)');fill.addColorStop(1,'rgba(25,42,66,0)');
 g.fillStyle=fill;g.beginPath();g.arc(48,48,44,0,7);g.fill();
 g.strokeStyle='rgba(235,245,255,.85)';g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(48,48,32,.5,2.6);g.stroke();
 g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(35,30,10,7,-.6,0,7);g.fill();return c;})();
function drawRainScreen(g,w,h,dt,raining,speed){
 const make=()=>{const big=Math.random()<.14;return{x:Math.random()*w,y:Math.random()*h,r:h*(big?.022+Math.random()*.018:.005+Math.random()**2*.015),a:0,age:0,
   v:Math.random()<(big?.45:.06)?h*(.07+Math.random()*.2):0,tr:[]};};
 if(raining){if(!screenDrops.length)for(let i=0;i<60;i++)screenDrops.push(make());let n=dt*(55+speed*1.6);while(n>0){if(Math.random()<n&&screenDrops.length<240)screenDrops.push(make());n--;}}
 else if(screenDrops.length)screenDrops.splice(0,Math.ceil(dt*90));
 const arms=[[w*.27,h*1.08],[w*.72,h*1.08]],R=h*1.0;let ang=null,prev=null;
 if(WIPE.on||WIPE.phase%1>.02){const p0=WIPE.phase;WIPE.phase+=dt*.85;if(!WIPE.on&&Math.floor(p0)!==Math.floor(WIPE.phase))WIPE.phase=0;
  const f=p=>Math.PI*(1.04+.9*(.5-.5*Math.cos(p*2*Math.PI)));prev=f(p0);ang=f(WIPE.phase);}
 g.lineCap='round';
 for(let i=screenDrops.length-1;i>=0;i--){const d=screenDrops[i];d.a=Math.min(1,d.a+dt*7);d.age+=dt;
  if(d.v){d.y+=d.v*dt;d.x+=Math.sin(d.age*7+d.r)*dt*h*.008;if(!d.tr.length||d.y-d.tr[d.tr.length-1][1]>h*.012){d.tr.push([d.x,d.y]);if(d.tr.length>9)d.tr.shift();}}
  if(speed>20){const k=(speed-20)*.0025*dt;d.x+=(d.x-w/2)*k;d.y+=(d.y-h*.45)*k;}
  if(ang!==null){const lo=Math.min(prev,ang)-.03,hi=Math.max(prev,ang)+.03;
   if(arms.some(([x,y])=>{const dx=d.x-x,dy=d.y-y,r=Math.hypot(dx,dy);let t=Math.atan2(dy,dx);if(t<0)t+=2*Math.PI;return r<R&&r>h*.15&&t>=lo&&t<=hi;})){screenDrops.splice(i,1);continue;}}
  if(d.y>h+d.r||d.x<-d.r||d.x>w+d.r||d.age>14){screenDrops.splice(i,1);continue;}
  if(d.tr.length>1){g.globalAlpha=.3*d.a;g.strokeStyle='#cfe2f7';g.lineWidth=d.r*.7;g.beginPath();g.moveTo(d.tr[0][0],d.tr[0][1]);for(const p of d.tr)g.lineTo(p[0],p[1]);g.lineTo(d.x,d.y);g.stroke();}
  g.globalAlpha=d.a*.88;g.drawImage(DROP,d.x-d.r,d.y-d.r*1.15,d.r*2,d.r*2.3);}
 g.globalAlpha=1;
 if(ang!==null){g.lineCap='round';for(const[x,y]of arms){const c=Math.cos(ang),s=Math.sin(ang);g.strokeStyle='#101216';g.lineWidth=h*.012;g.beginPath();g.moveTo(x,y);g.lineTo(x+c*R*.72,y+s*R*.72);g.stroke();
   g.lineWidth=h*.022;g.beginPath();g.moveTo(x+c*R*.22,y+s*R*.22);g.lineTo(x+c*R,y+s*R);g.stroke();}}
}
