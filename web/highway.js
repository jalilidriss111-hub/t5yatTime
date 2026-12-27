'use strict';
// ===== الطريق السريع: لا ينتهي، يُحمَّل أمامك ويختفي خلفك =====
{const F=FRANKLIN,L=F.L,COP=3,X0=850;
 const cx=z=>{const f=(((z%L)+L)%L)/F.step,i=f|0,t=f-i;return X0+F.x[i]*(1-t)+F.x[Math.min(F.x.length-1,i+1)]*t;};
 const cy=()=>0;
 TRACKDATA.highway={nx:0,nz:0,cell:16,k:'',path:Array.from({length:17},(_,i)=>[cx(i*L/16),i*L/16])};
 TRACKS.push({id:'highway',name:'الطريق السريع',diff:2,desc:'طريق سريع بلا نهاية',free:1,loop:1});
 function build(q){
  const info=TRACKS.find(t=>t.id==='highway'),P=[],Y=[],Tn=[],Nr=[],N=L*COP/4+1;
  for(let i=0;i<N;i++){const z=i*4,d=(cx(z+1)-cx(z-1))/2,l=Math.hypot(d,1);P.push([cx(z),z]);Y.push(cy(z));Tn.push([d/l,1/l]);Nr.push([-1/l,d/l]);}
  const chunks=new Map(),ch=(z,l='b')=>{const k=Math.min(L/160-1,(z/160)|0);let c=chunks.get(k);if(!c){c={b:new Builder(),t:new Builder(),h:new Builder()};chunks.set(k,c);}return c[l];};
  let seed=77;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  // ارتفاع الأرض: يساير الطريق ثم تلال بعيدة (دورية كل 960 متر)
  const gy=(x,z)=>{const d=Math.abs(x-cx(z)),far=Math.max(0,d-70)*.09*(1+.8*Math.sin(z/L*37.7+x*.02));return -1.3+(d>150?far*.6:0);};
  const xs=[-420,-300,-200,-130,-80,-45,-17,0,17,45,80,130,200,300,420];
  for(let z=0;z<L;z+=16){const b=ch(z);for(let k=0;k<xs.length-1;k++){const p=(a,zz)=>{const x=cx(zz)+xs[a];return[x,gy(x,zz),zz];};
    const col=[[.40,.50,.21],[.47,.54,.25],[.55,.52,.29],[.36,.47,.2]][(k*3+(z/48|0))%4];b.quad(p(k,z),p(k+1,z),p(k+1,z+16),p(k,z+16),col,3);}}
  const at=(i,o,y)=>[P[i][0]+Nr[i][0]*o,Y[i]+y,P[i][1]+Nr[i][1]*o];
  const lamps=[],n1=L/4;
  for(let i=0;i<n1;i++){const j=i+1,b=ch(P[i][1]),band=(u,v,y,col,m)=>b.quad(at(i,u,y),at(i,v,y),at(j,v,y),at(j,u,y),col,m),ang=Math.atan2(Tn[i][1],Tn[i][0]);
   band(-10,10,0,[.19,.2,.23],1);
   for(const s of[-1,1]){band(s*9.15,s*9.4,.02,[.93,.93,.9],9);band(s*.75,s*.98,.02,[.96,.75,.15],9);if(i%3<2)band(s*4.72,s*4.96,.02,[.93,.93,.9],9);
    band(s*10,s*12.6,-.01,[.33,.33,.35],10);b.quad(at(i,s*12.6,-.015),at(i,s*16.5,-1.35),at(j,s*16.5,-1.35),at(j,s*12.6,-.015),[.4,.52,.2],3);
    // حاجز حديدي جانبي
    for(const[y0,y1]of[[.45,.7],[.82,1.02]])b.quad(at(i,s*9.9,y0),at(j,s*9.9,y0),at(j,s*9.9,y1),at(i,s*9.9,y1),[.74,.77,.81],10);
    const p=at(i,s*9.97,0);b.box(p[0],p[1],p[2],.07,1,.07,[.4,.42,.46],10);
    if(i%4===0){const r=at(i,s*9.8,.86);b.box(r[0],r[1],r[2],.04,.12,.09,s>0?[1,.55,.1]:[.92,.94,1],6);}
    // حاجز إسمنتي وسطي
    b.quad(at(i,s*.42,0),at(j,s*.42,0),at(j,s*.17,.9),at(i,s*.17,.9),i%2?[.73,.72,.68]:[.69,.68,.65],0);}
   band(-.17,.17,.9,[.8,.79,.75],0);
   if(i%10===5){const p=at(i,0,0);b.box(p[0],p[1],p[2],.16,9,.16,[.42,.44,.48],10,ang);
    for(const s of[-1,1]){const h=at(i,s*3.2,9),m=at(i,s*1.6,9);b.box(m[0],m[1],m[2],.09,.14,1.65,[.42,.44,.48],10,ang);b.box(h[0],h[1]-.14,h[2],.3,.18,.42,[1,.9,.65],6,ang);lamps.push({p:h,i,g:Y[i]});}}
   for(let k=0;k<[0,2,4,6][q.detail];k++){const s=rnd()<.5?-1:1,o=s*(13+rnd()*rnd()*40),p=at(i,o,0),y=gy(p[0],p[2]),g=rnd()<.25?[.64,.6,.3]:[.3+rnd()*.15,.5+rnd()*.14,.18];
    for(let t=0;t<3;t++){const a=rnd()*6.28,x=p[0]+Math.cos(a)*.3,z=p[2]+Math.sin(a)*.3;b.tri([x-.13,y,z],[x+.13,y,z],[x+Math.cos(a)*.25,y+.5+rnd()*.5,z+Math.sin(a)*.25],g,8);}}}
  // أشجار وعمارات بعيدة
  const tree=(x,z,s)=>{const b=ch(z,'t'),y=gy(x,z)-.3,g=[.17+rnd()*.1,.36+rnd()*.14,.15],seg=q.detail>1?9:6;b.box(x,y,z,.2*s,1.8*s,.2*s,[.34,.25,.16],0);
   for(let lv=0;lv<3;lv++){const r=(2.2-lv*.55)*s,h=y+(1.2+lv*1.25)*s;for(let a=0;a<seg;a++){const u=a/seg*6.283,v=(a+1)/seg*6.283;b.tri([x+Math.cos(u)*r,h,z+Math.sin(u)*r],[x+Math.cos(v)*r,h,z+Math.sin(v)*r],[x,h+2.1*s,z],g.map(c=>c*(1+lv*.08)),8);}}};
  for(let n=0;n<[30,55,90,130][q.detail];n++){const z=4+rnd()*(L-8),s=rnd()<.5?-1:1;tree(cx(z)+s*(18+rnd()*rnd()*120),z,.8+rnd()*.9);}
  // مباني المجسم بواجهات من الصور
  const tints=[[.95,.93,.88],[1,.9,.76],[.98,.98,.98],[.93,.8,.68],[.86,.9,.94]];
  for(const[bx,z,hw,hd,ang,h]of F.b){const x=X0+bx,glass=(hw*hd>90&&rnd()<.5)||rnd()<.12,H=Math.max(6.2,Math.min(34,h*1.1+(hw*hd>110?9:0)));
   ch(z,'h').box(x,-1.4,z,hw,H+1.4,hd,glass?[.6,.7,.8]:tints[(rnd()*5)|0],glass?13:2,ang,[.55,.52,.5]);}
  // جسر علوي ولوحات إرشادية
  const bridge=(z,h,deck,col)=>{const i=z/4,b=ch(z),ang=Math.atan2(Tn[i][1],Tn[i][0]);
   for(const o of[-13,13]){const p=at(i,o,0);b.box(p[0],p[1]-1.5,p[2],deck?1.4:.25,h+1.5,deck?.7:.25,col,0,ang);}
   b.box(P[i][0],Y[i]+h,P[i][1],deck?3.2:.25,deck?1.1:.3,14.5,col,0,ang);
   if(deck)for(const d of[-3,3])b.box(P[i][0]+Tn[i][0]*d,Y[i]+h+1.1,P[i][1]+Tn[i][1]*d,.12,1,14.5,[.72,.74,.77],10,ang);
   else for(const o of[-5,5]){const p=at(i,o,h-1.9);b.box(p[0],p[1],p[2],.08,1.9,3,[.04,.36,.18],10,ang);
     for(const yy of[.45,1.2]){const a=at(i,o,h-1.9+yy);b.box(a[0]-Tn[i][0]*.1,a[1],a[2]-Tn[i][1]*.1,.04,.22,2.2,[.95,.96,.95],6,ang);}}};
  bridge(960,6.6,true,[.68,.65,.58]);bridge(240,7.6,false,[.45,.47,.5]);bridge(1440,7.6,false,[.45,.47,.5]);
  const base=[...chunks.entries()].map(([k,b])=>{const mk=b=>{if(!b.n)return null;const m=b.mesh();flatNormals(m,b);return m;};const z=k*160+80;return{x:cx(z),z,m:mk(b.b),mt:mk(b.t),mh:mk(b.h)};});
  const list=[],all=[];
  for(let c=0;c<COP;c++){for(const o of base)list.push({x:o.x,z:o.z+c*L,m:o.m,mt:o.mt,mh:o.mh,M:T(0,0,c*L)});
   for(const l of lamps)all.push({p:[l.p[0],l.p[1],l.p[2]+c*L],i:l.i+c*n1,g:l.g});}
  W={id:'highway',period:L,detail:q.detail,info,P,Y,T:Tn,Nr,N,chunks:list,lamps:all,bumps:[],len:L*COP};
 }
 const bw=buildWorld;buildWorld=function(id,q){if(id!=='highway')return bw(id,q);if(W&&W.id===id&&W.detail===q.detail)return;if(W)W.chunks.forEach(c=>{freeMesh(c.m);freeMesh(c.mt);freeMesh(c.mh);});build(q);};
 // تجهيز موديلات الزحمة مسبقا (يمنع التقطيع أثناء اللعب) ووضع البداية
 const it=initTraffic;initTraffic=function(n,f){for(const c of CARS){prepCar(c.id,true);lightMesh(c.id);}
  if(W.info.loop){const r=roadAt(W.period+14,2.9);P.s=f=W.period+14;P.idx=r.i;P.y=r.y;P.st.x=r.x;P.st.z=r.z;P.st.psi=camYaw=r.yaw;}
  it(n,f);if(W.info.loop){EV.cp=P.s+900;EV.cpOn=!W.nocp;EV.bus=false;EV.stopS=-1e5;EV.lastS=P.s;}};
 // عند قطع دورة كاملة نرجع كل شيء 960 مترا للخلف دون أن يلاحظ اللاعب
 const sm=sim;sim=function(dt){sm(dt);if(!game.on||!W.info.loop||P.s<W.period*2)return;
  const s=P.st;P.s-=W.period;s.z-=W.period;const r=roadAt(P.s,P.lat);P.idx=r.i;
  for(const t of traffic)t.s-=W.period;
  for(const k of['cp','spot','lastS'])if(EV[k]!==undefined)EV[k]-=W.period;
  for(const o of[EV.walk,EV.chase,EV.rear,EV.ch])if(o){o.s-=W.period;if(o.go!==undefined)o.go-=W.period;}
  for(const a of skids)for(const p of a)p[2]-=W.period;for(const p of parts)p.p[2]-=W.period;P['k-0.72']=P['k0.72']=null;};
}
