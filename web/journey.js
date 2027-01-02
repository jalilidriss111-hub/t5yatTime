'use strict';
// ===== التجوال الحر من طريق 12: العاصمة ← الطريق السيار ← وهران (يتحمّل قطعة قطعة) =====
{const HW=21.5,SL=160,TAU=6.28318;
 const hash=n=>{let s=(n*7919+13)%2147483647;return()=>(s=(s*16807)%2147483647)/2147483647;};
 const WALL=[[.95,.93,.88],[.91,.86,.75],[.87,.83,.75],[.77,.62,.46],[.69,.66,.6],[.95,.93,.88]],RED=[.72,.33,.2],ROAD=[.2,.21,.24],WHITE=[.93,.93,.9];
 let J=null;
 function makePath(){
  const P=W.P.slice(0,801),Y=W.Y.slice(0,801),T_=W.T.slice(0,801),Nr=W.Nr.slice(0,801),segs=[{k:'mosque',s0:0,s1:3200}];let x=P[800][0],z=P[800][1],psi=0;
  const step=p=>{psi=p;const tx=Math.sin(p),tz=Math.cos(p);x+=tx*4;z+=tz*4;P.push([x,z]);Y.push(0);T_.push([tx,tz]);Nr.push([-tz,tx]);};
  const turn=len=>{const a=psi,n=len/4;for(let i=1;i<=n;i++){const t=i/n;step(a*(1-t*t*(3-2*t)));}};
  const seg=(k,fn,extra)=>{const s0=(P.length-1)*4;fn();segs.push(Object.assign({k,s0,s1:(P.length-1)*4},extra));};
  const leg=(k,name,sea)=>seg(name,()=>{const a=psi;for(const d of JDATA[k].psi)step(a+d);},{data:JDATA[k],sea});
  const real=!!(save.race.real&&window.DZR);
  const hw=(name,len,amp,extra)=>seg(name,()=>{if(real&&DZR.segs[name]){for(const a of DZR.segs[name])step(a);return;}const n=len/4;for(let i=0;i<n;i++){const t=i/n;step(amp*Math.sin(t*TAU*2)*Math.sin(t*3.14159));}},extra);
  leg('13','port',1);turn(320);leg('14','algiers',1);turn(520);leg('17','west',1);turn(320);leg('algeria','coast',1);turn(720);
  hw('blida',3200,.22,{gr:[[.3,.46,.2],[.36,.5,.22],[.45,.5,.24]],tree:1.6,hill:28});
  hw('aindefla',3600,.3,{gr:[[.5,.52,.24],[.62,.55,.28],[.34,.48,.2]],tree:.8,hill:55});
  hw('chlef',3400,.25,{gr:[[.55,.5,.27],[.4,.5,.22],[.66,.56,.33]],tree:.7,hill:34,river:.55});
  hw('relizane',3000,.18,{gr:[[.68,.57,.36],[.62,.5,.3],[.56,.54,.3]],tree:.35,hill:18});
  hw('mascara',2800,.24,{gr:[[.45,.43,.2],[.6,.46,.28],[.33,.45,.18]],tree:1,hill:36});
  turn(320);leg('19','oran',1);turn(320);hw('oran_end',600,0,{gr:[[.55,.52,.36]],tree:.5,hill:0});
  return{P,Y,T:T_,Nr,segs,real};}
 // الرجعة: العالم نفسه، والسياقة بالعكس. F = موضع بإحداثيات الذهاب
 const F=(s,lat)=>{if(!W.rev)return roadAt(s,lat);const r=roadAt(W.len-s,-lat);r.yaw+=3.14159265;r.i=Math.max(0,Math.min(W.N-1,(s/4)|0));return r;};
 window.journeyAt=F;
 const segAt=s=>J.segs.find(g=>s>=g.s0&&s<g.s1)||J.segs[J.segs.length-1];
 // ---- اللافتات ----
 function signs(){const L=[],S=n=>J.segs.find(g=>g.k===n),add=(seg,o,t,sub,col)=>{const g=S(seg);if(J.real&&DZR.segs[seg]){if(!t.startsWith('ولاية'))return;}L.push({s:g.s0+o,t,sub,col:col||[.04,.36,.18]});};
  add('port',60,'ميناء الجزائر','باب الوادي ↑',[.08,.3,.68]);add('algiers',100,'الجزائر الوسطى','القصبة ↑',[.08,.3,.68]);add('west',100,'باب الوادي','الرايس حميدو ↑',[.08,.3,.68]);
  add('coast',100,'الساحل الغربي','وهران ↑',[.08,.3,.68]);
  add('blida',60,'ولاية الجزائر تتمنى لكم طريقاً سعيداً','وهران ↑');add('blida',420,'ولاية البليدة ترحب بكم','بوفاريك');add('blida',2000,'العفرون','عين الدفلى ↑');
  add('aindefla',60,'ولاية عين الدفلى ترحب بكم','بومدفع');add('aindefla',1700,'خميس مليانة','الشلف ↑');
  add('chlef',60,'ولاية الشلف ترحب بكم','وادي الفضة');add('chlef',1750,'وادي الشلف','غليزان ↑');
  add('relizane',60,'ولاية غليزان ترحب بكم','يلل');add('relizane',1600,'وادي رهيو','معسكر ↑');
  add('mascara',60,'ولاية معسكر ترحب بكم','سيق');add('mascara',1700,'سيق','وهران ↑');
  add('oran',40,'ولاية وهران ترحب بكم','الباهية');add('oran',1900,'وسط مدينة وهران','الكورنيش ↑',[.08,.3,.68]);
  townSigns(L,false);return L;}
 const townSigns=(L,rev)=>{if(J.real)for(const[k,o,,name]of DZR.towns){const s=J.segs.find(x=>x.k===k).s0+o;L.push({s:rev?W.len-s-300:s-300,t:name,sub:(rev?'الجزائر':'وهران')+' ↑',col:[.04,.36,.18]});}};
 function backSigns(){const L=[],add=(n,o,t,sub,col)=>{const g=J.segs.find(x=>x.k===n);if(J.real&&DZR.segs[n]){if(!t.startsWith('ولاية'))return;if(o>500)o=g.s1-g.s0-600;}L.push({s:W.len-g.s1+o,t,sub,col:col||[.04,.36,.18]});};
  const B=[.08,.3,.68];
  add('oran',200,'ولاية وهران تتمنى لكم طريقاً سعيداً','الجزائر العاصمة ↑');add('oran',2100,'وسط مدينة وهران','الجزائر ↑',B);
  add('mascara',60,'ولاية معسكر ترحب بكم','سيق');add('relizane',60,'ولاية غليزان ترحب بكم','وادي رهيو');add('relizane',1700,'غليزان','الشلف ↑');
  add('chlef',60,'ولاية الشلف ترحب بكم','وادي الشلف');add('chlef',1750,'وادي الفضة','عين الدفلى ↑');add('aindefla',60,'ولاية عين الدفلى ترحب بكم','خميس مليانة');
  add('blida',60,'ولاية البليدة ترحب بكم','العفرون');add('blida',2600,'ولاية الجزائر ترحب بكم','الجزائر العاصمة ↑',B);add('coast',100,'الساحل الغربي','باب الوادي ↑',B);add('port',60,'ميناء الجزائر','الجزائر الوسطى',B);
  townSigns(L,true);return L;}
 function textQuads(b,text,px,py,w,h,at){const c=document.createElement('canvas');c.width=256;c.height=32;const g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';
  let f=28;do{g.font='bold '+f+'px sans-serif';f--;}while(g.measureText(text).width>250&&f>10);g.fillText(text,128,17);const d=g.getImageData(0,0,256,32).data;
  for(let y=0;y<32;y++)for(let x=0;x<256;){if(d[(y*256+x)*4+3]<100){x++;continue;}let e=x;while(e<256&&d[(y*256+e)*4+3]>=100)e++;
   const u0=px+x/256*w,u1=px+e/256*w,v0=py-y/32*h,v1=py-(y+1)/32*h;b.quad(at(u0,v1),at(u1,v1),at(u1,v0),at(u0,v0),[.97,.98,.97],6);x=e;}}
 const clear=(x,z,r)=>{const H=J.hash,cx=Math.floor(x/48),cz=Math.floor(z/48);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const n of H.get((cx+i)+','+(cz+j))||[]){const p=J.P[n];if((p[0]-x)**2+(p[1]-z)**2<r*r)return false;}return true;};
 function buildChunk(k){
  const c=J.chunks[k],s0=k*SL,s1=Math.min(W.len-4,s0+SL),b=new Builder(),t=new Builder(),h=new Builder(),q=Q(),rnd=hash(k+1),D_=q.name==='Ultra'?3:q.detail,lamps=[];
  let R=F;const d0=W.rev?W.len-s1:s0,d1=W.rev?W.len-s0:s1;
  const at=(s,lat,y)=>{const r=R(s,lat);return[r.x,y,r.z];};
  const box=(bb,s,lat,y,hl,hh,hs,col,m)=>{const r=R(s,lat);bb.box(r.x,y,r.z,hl,hh,hs,col,m||0,-r.yaw);};
  const strip=(a,e,u,v,y,col,m)=>b.quad(at(a,u,y),at(a,v,y),at(e,v,y),at(e,u,y),col,m);
  // مبنى موجّه: جدران بنوافذ وسقف
  const house=(s,lat,hx,hz,ang,H,col,red)=>{const r=F(s,lat),i=r.i,tx=J.T[i][0],tz=J.T[i][1],nx=J.Nr[i][0],nz=J.Nr[i][1],ax=tx*Math.cos(ang)+nx*Math.sin(ang),az=tz*Math.cos(ang)+nz*Math.sin(ang);
   if(window.VISIT&&VISIT.clear(s,lat)||window.ORAN&&ORAN.skip(s,lat)||window.SIDE&&SIDE.skip(s,lat))return;
   hx=Math.min(hx,18);hz=Math.min(hz,14);const p=(u,v,y)=>[r.x+ax*u-az*v,y,r.z+az*u+ax*v],C=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]];
   for(const[u,v]of[...C,[0,0],[0,-hz],[0,hz],[-hx,0],[hx,0]]){const q_=p(u,v,0);if(!clear(q_[0],q_[2],28))return;}
   for(let e=0;e<4;e++){const m=C[e],n=C[(e+1)%4];h.quad(p(m[0],m[1],0),p(n[0],n[1],0),p(n[0],n[1],H),p(m[0],m[1],H),col,18);}
   if(red){h.quad(p(-hx,-hz,H),p(hx,-hz,H),p(hx*.6,0,H+2.4),p(-hx*.6,0,H+2.4),RED,0);h.quad(p(hx,hz,H),p(-hx,hz,H),p(-hx*.6,0,H+2.4),p(hx*.6,0,H+2.4),RED,0);h.tri(p(hx,-hz,H),p(hx,hz,H),p(hx*.6,0,H+2.4),RED,0);h.tri(p(-hx,hz,H),p(-hx,-hz,H),p(-hx*.6,0,H+2.4),RED,0);}
   else h.quad(p(-hx,-hz,H),p(hx,-hz,H),p(hx,hz,H),p(-hx,hz,H),[.8,.77,.7],0);};
  const tree=(s,lat,sz,abs)=>{const r=abs||F(s,lat),x=r.x,z=r.z;if(!abs&&(!clear(x,z,25.5)||(window.VISIT&&VISIT.clear(s,lat))||(window.ORAN&&ORAN.inOran(s))||(window.SIDE&&SIDE.skip(s,lat))))return;VEG.put(t,x,0,z,7.6*sz,[2,3,3,4,5][(rnd()*5)|0]);};
  const palm=(s,lat,sz)=>{if(window.SIDE&&SIDE.skip(s,lat))return;const r=F(s,lat);VEG.put(t,r.x,0,r.z,8.6*sz,(rnd()*2)|0);};
  const car=(s,lat,col)=>{box(h,s,lat,.35,.95,.65,2.15,col,10);box(h,s,lat,1,.86,.55,1.15,[.2,.26,.32],10);for(const u of[-.95,.95])for(const v of[-1.35,1.35])box(h,s+v,lat+u,0,.14,.6,.36,[.05,.05,.06]);};
  const stations=J.stations,nearSt=s=>stations.some(v=>s>v-20&&s<v+90);
  // ---- الطريق ----
  for(let s=s0;s<s1;s+=4){const e=s+4,i=s/4;
   strip(s,e,-HW,HW,0,ROAD,1);
   for(const d of[-1,1]){strip(s,e,d*4.75,d*4.98,.03,[.96,.75,.15],9);strip(s,e,d*20.55,d*20.8,.03,WHITE,9);if(i%3<2)for(const o of[8.85,12.75,16.65])strip(s,e,d*(o-.11),d*(o+.11),.03,WHITE,9);
    strip(s,e,d*HW,d*24.2,-.01,[.36,.36,.38],10);
    const open=(W.rev?d<0:d>0)&&(window.SIDE&&SIDE.gap(s)||window.VISIT&&VISIT.gap(s));if(!open)b.quad(at(s,d*24,.55),at(e,d*24,.55),at(e,d*24,.95),at(s,d*24,.95),[.74,.77,.81],10);if(!open&&i%2===0)box(b,s,d*24.05,0,.07,.9,.07,[.4,.42,.46],10);
    b.quad(at(s,d*4.2,0),at(e,d*4.2,0),at(e,d*3.9,.5),at(s,d*3.9,.5),[.74,.73,.68],0);}
   {const dry=segAt(s).dry;strip(s,e,-3.9,3.9,.12,dry?[.68,.58,.38]:[.3,.45,.2],dry?0:3);}
   if(s%40===20)for(const d of[-1,1]){if((W.rev?d<0:d>0)&&(window.SIDE&&SIDE.gap(s)||window.VISIT&&VISIT.gap(s)))continue;box(b,s,d*23.4,0,.12,9,.12,[.6,.62,.66],10);box(b,s,d*22.3,8.9,1.1,.12,.12,[.6,.62,.66],10);box(b,s,d*21.3,8.75,.3,.14,.18,[1,.85,.55],6);lamps.push({p:at(s,d*21.3,8.7),i:(s/40)|0,g:0});}}
  // ---- الأرض والمحيط ----
  for(let s=s0;s<s1;s+=40){const g=segAt(s),o=s-g.s0,D=g.data,e=Math.min(s1,s+40);
   const gr=D?[[.3,.46,.2],[.62,.58,.5],[.34,.48,.2]]:g.gr,pick=(a)=>gr[Math.abs((s/160|0)*3+a)%gr.length];
   const cs=D?D.coast[Math.min(D.coast.length-1,o/100|0)]:0,river=g.river&&Math.abs(o-(g.s1-g.s0)*g.river)<40;
   for(const d of[-1,1]){const lim=D&&d>0?cs:280,cuts=[24,Math.min(90,lim),Math.min(170,lim),lim];
    if(river){strip(s,e,d*24,d*300,-.05,[.1,.34,.44],7);continue;}
    for(let n=0;n<3;n++)if(cuts[n+1]>cuts[n])strip(s,e,d*cuts[n],d*cuts[n+1],-.06,pick(n+(d>0?2:0)),g.dry?0:gr[0][1]>gr[0][0]||!D?3:0);
    if(D&&d>0){strip(s,e,cs,cs+10,-.04,[.82,.74,.56]);strip(s,e,cs+10,700,-.09,[.07,.3,.48],7);
     for(let n=0;n<4;n++){const g_=.45+rnd()*.25;box(b,s+rnd()*40,cs+7+rnd()*5,-.4,.8+rnd(),.8+rnd(),.9+rnd(),[g_,g_*.96,g_*.9]);}}
    else if(!D&&g.hill&&!(window.PLACES&&PLACES.near(s,d))&&!(window.CITY&&CITY.near(s,d))&&(!J.real||[150,290,430].every(l=>{const r=F(s+20,d*l);return clear(r.x,r.z,110);}))){const H=v=>g.hill*(.35+.65*Math.abs(Math.sin(v*.0061+d)*Math.sin(v*.0017+d*2))),col=pick(1).map(v=>v*.82);
     b.quad(at(s,d*150,-.1),at(s,d*290,H(s)),at(e,d*290,H(e)),at(e,d*150,-.1),col,3);b.quad(at(s,d*290,H(s)),at(s,d*430,-.1),at(e,d*430,-.1),at(e,d*290,H(e)),col,3);}
    else if(!D)strip(s,e,d*280,d*430,-.06,pick(2),3);}
   if(river){for(const d of[-24.4,24.4])box(b,s+20,d,0,.3,1.3,20,[.8,.78,.72]);}
   if(!D&&!river){const n=Math.round(g.tree*[3,6,9,14][D_]);for(let m=0;m<n;m++){const d=rnd()<.5?-1:1,lat=d*(28+rnd()*rnd()*115);if(d>0&&nearSt(s))continue;tree(s+rnd()*40,lat,.7+rnd()*.7);}
    if(rnd()<.16){const d=rnd()<.5?-1:1,lat=d*(55+rnd()*70);if(!(d>0&&nearSt(s)))for(let m=0;m<3;m++)house(s+m*13,lat+rnd()*8,5,4,rnd()*.6,4+rnd()*3,WALL[(rnd()*4)|0],true);}}
   if(g.city&&!river)for(const d of[-1,1])for(let m=0;m<[1,2,3,4][D_];m++)house(s+rnd()*40,d*(34+rnd()*90),4+rnd()*4,4+rnd()*3,rnd()*.6-.3,6+rnd()*10,WALL[(rnd()*6)|0],rnd()<.5);
   if(D)for(const d of[-1,1])if(o%80<40){palm(s+10,d*26.5,.75+rnd()*.2);if(D_>1)tree(s+30,d*27,.6);}}
  // ---- مباني وأشجار وطرق الخرائط الحقيقية ----
  for(const g of J.segs)if(g.data&&g.s1>s0&&g.s0<s0+SL){const D=g.data,inR=o=>o+g.s0>=s0&&o+g.s0<s0+SL;
   D.b.forEach((a,n)=>{if(!inR(a[0])||(D_<1&&n%2))return;house(g.s0+a[0],a[1],a[2],a[3],a[4],a[5],WALL[n%6],a[5]<14&&n%5<3);});
   for(const a of D.t)if(inR(a[0]))tree(g.s0+a[0],a[1],1);
   // نملأ الفراغات في المدن بديار بيضاء
   for(let o=Math.max(0,((s0-g.s0)/40|0)*40);o<g.s1-g.s0&&o+g.s0<s0+SL;o+=40){if(!inR(o))continue;const cs=D.coast[Math.min(D.coast.length-1,o/100|0)];
    for(const d of[-1,1]){const have=D.b.filter(a=>a[0]>=o&&a[0]<o+40&&a[1]*d>0).length;for(let m=have;m<[2,3,5,7][D_];m++){const lat=34+rnd()*140;if(d>0&&lat>cs-18)continue;
      house(g.s0+o+rnd()*40,d*lat,4+rnd()*4,4+rnd()*3,rnd()*.8-.4,6+rnd()*9,WALL[(rnd()*6)|0],rnd()<.55);}}}}
  if(J.extra)J.extra({s0,s1,b,t,h,box,at,house,tree,F});
  if(window.VISIT)VISIT.draw({s0:d0,s1:d1,h,at,box});
  if(J.real)for(const[k,o,side,]of DZR.towns){const S=J.segs.find(x=>x.k===k).s0+o;if(S<s0-260||S>=s1+260)continue;const rn=hash((S|0)+k.length+s0);
   for(let s=Math.max(s0,S-260);s<Math.min(s1,S+260);s+=20)for(const d of[-1,1])for(let m=0;m<(d===side?[2,3,4,5]:[0,1,1,2])[D_];m++){const lat=34+m*24+rn()*8,flats=rn()<.4;
    if(Math.abs(s-S)<40&&d===side&&lat<85)continue;house(s+rn()*8,d*lat,flats?9:5,flats?6:4,rn()*.15,flats?12+rn()*6:4+rn()*4,WALL[(rn()*6)|0],!flats);}
   const q_=F(S,side*55);if(S>=s0&&S<s1&&clear(q_.x,q_.z,30)&&!(window.SIDE&&SIDE.skip(S,side*55))){const W_=[.95,.93,.88],G_=[.1,.42,.26];
    box(h,S,side*55,0,9,8,11,W_,18);box(h,S,side*55,8,4,3,4,G_);box(h,S+17,side*55,0,2.2,26,2.2,W_,18);box(h,S+17,side*55,26,2.9,.8,2.9,G_);box(h,S+17,side*55,26.8,1.2,4,1.2,W_);box(h,S+17,side*55,30.8,.5,1.6,.5,[.96,.78,.2]);}}
  // ---- محطات الوقود ----
  R=roadAt;
  for(const v of stations)if(v>=d0&&v<d1&&!(window.SIDE&&SIDE.gap(v))){for(let s=v-12;s<v+72;s+=12)strip(s,s+12,24.2,58,.02,[.5,.5,.52],10);
   for(const[s,l]of[[v+12,29],[v+12,43],[v+44,29],[v+44,43]])box(h,s,l,0,.22,5.5,.22,[.85,.85,.88],10);
   box(h,v+28,36,5.5,9,.8,20,[.95,.95,.95]);box(h,v+28,36,5.7,9.15,.35,20.15,[.82,.1,.1]);
   for(const s of[v+18,v+38])for(const l of[32,40]){box(h,s,l,0,.45,1.7,.8,[.85,.15,.12],10);box(h,s,l,1.1,.47,.4,.6,[.95,.96,.98],6);}
   box(h,v+30,53,0,4,4,14,[.93,.9,.82],18);
   // شاحنة التعبئة
   box(h,v+66,36,.9,1.25,2.4,3.6,[.8,.82,.86],10);box(h,v+71,36,.6,1.2,2.4,1.1,[.85,.14,.1],10);for(const u of[-2.6,.2,2.6,5])for(const l of[34.9,37.1])box(h,v+66+u,l,0,.2,.9,.5,[.05,.05,.06]);
   box(h,v-8,27,0,.2,6,.2,[.6,.62,.66],10);box(h,v-8,27,6,2.6,2.4,.15,[.04,.36,.18],10);textQuads(h,'محطة وقود',24.6,8.2,4.8,1.2,(u,y)=>at(v-8.3,u,y));}
  // ---- سيارات معطلة على الخط الأصفر بالفلاشر ----
  for(const v of J.broken)if(v>=d0&&v<d1){car(v,22.6,[[.93,.93,.95],[.15,.3,.62],[.72,.1,.1]][(v/SL|0)%3]);
   for(const u of[-.75,.75])for(const z of[-2.18,2.18])box(h,v+z,22.6+u,.7,.14,.18,.05,[1,.55,.05],22);
   // السائق واقف بجانبها
   for(const l of[22.7,23]) box(h,v-3.6,l,0,.1,.85,.12,[.16,.2,.32]);box(h,v-3.6,22.85,.85,.28,.68,.17,[.75,.2,.15]);box(h,v-3.6,22.85,1.55,.14,.28,.14,[.8,.62,.48]);
   b.tri(at(v-9,22.3,.05),at(v-9,22.9,.05),at(v-9,22.6,.6),[.95,.25,.1],6);}
  // ---- لافتات الطريق ----
  const boards=[];
  for(const g of J.signs)if(g.s>=d0&&g.s<d1){const blue=g.col[2]>.5;
   boards.push(...SGN.gantry(h,at,g.s,4.1,23.6,[{t:'الطريق السيار',sub:'شرق - غرب',shield:'A1',w:.8},{t:g.t,arrow:'up',w:1.3},{t:g.sub.replace(/ *[↑↗]/g,''),arrow:'up',w:.9,col:blue?'#14509c':undefined}],6.7));}
  SGN.free(c.sg);c.sg=boards;
  const mk=bb=>{if(!bb.n)return null;const m=bb.mesh();flatNormals(m,bb);return m;};c.m=mk(b);c.mt=mk(t);c.mh=mk(h);c.lamps=lamps;c.on=true;
  W.lamps=W.lamps.concat(lamps);}
 function dropChunk(c){for(const m of[c.m,c.mt,c.mh])if(m)freeMesh(m);if(c.lamps){const S=new Set(c.lamps);W.lamps=W.lamps.filter(l=>!S.has(l));}SGN.free(c.sg);c.sg=null;c.m=c.mt=c.mh=c.lamps=null;c.on=false;}
 // يبني قطعة واحدة في كل إطار أمام اللاعب ويمسح ما وراءه
 function stream(s,all){const rev=W.rev,cur=((rev?W.len-s:s)/SL)|0,ahead=Math.min(14,Math.ceil((Q().dist+200)/SL)),n=J.chunks.length;
  const town=typeof P!=='undefined'&&P&&P.city,lo=cur-(rev?ahead:town?6:2),hi=cur+(rev?2:town?Math.max(6,ahead):ahead);
  for(let k=J.first;k<n;k++){const c=J.chunks[k];if(c.on&&(k<lo-1||k>hi+2))dropChunk(c);}
  const a=Math.max(J.first,lo),b=Math.min(n-1,hi);
  for(let i=0;i<=b-a;i++){const k=rev?b-i:a+i;if(!J.chunks[k].on){buildChunk(k);if(!all)return;}}}
 function extend(q){
  const E=save.race.east&&window.EAST,path=E?EAST.path(W):makePath(),len=(path.P.length-1)*4,seen=W.chunks.filter(c=>c.z<3200);
  J=Object.assign(path,{chunks:[],first:3200/SL,signs:null,stations:[],broken:[]});
  Object.assign(W,{east:E?+save.race.east:0,journey:1,real:!!J.real,P:J.P,Y:J.Y,T:J.T,Nr:J.Nr,N:J.P.length,len,period:len,baked:0,lamps:W.lamps.filter(l=>l.p[2]<3200),info:Object.assign({},W.info,{loop:0,free:1,name:E?EAST.name(0):'الجزائر ← وهران'})});
  J.hash=new Map();J.P.forEach((p,n)=>{const k=Math.floor(p[0]/48)+','+Math.floor(p[1]/48);if(!J.hash.has(k))J.hash.set(k,[]);J.hash.get(k).push(n);});
  W.rev=!!save.race.rev;
  if(W.rev){const neg=v=>[-v[0],-v[1]];W.P=J.P.slice().reverse();W.Y=J.Y.slice().reverse();W.T=J.T.slice().reverse().map(neg);W.Nr=J.Nr.slice().reverse().map(neg);W.info=Object.assign({},W.info,{name:E?EAST.name(1):'وهران ← الجزائر'});}
  J.signs=E?EAST.signs(J,W.rev,len):W.rev?backSigns():signs();if(E)J.extra=c=>EAST.extra(J,c);else if(J.real&&window.WEST)J.extra=c=>WEST.extra(J,c);for(let s=5200;s<len-800;s+=4800)J.stations.push(s);for(let s=4100;s<len-600;s+=2300)if(!J.stations.some(v=>Math.abs(v-s)<250))J.broken.push(s);
  const land=W.chunks.filter(c=>c.land&&!seen.includes(c));W.chunks=seen;
  for(let k=0;k<Math.ceil(len/SL);k++){const r=F(Math.min(len-4,k*SL+SL/2),0),c={x:r.x,z:r.z,m:null,mt:null,mh:null,M:T(0,0,0),on:false};J.chunks.push(c);if(k>=J.first)W.chunks.push(c);}
  stream(W.rev?startS():14,true);}
 const startS=()=>W.east?100:W.len-J.segs.find(g=>g.k==='oran').s1+100;
 const bw=buildWorld;buildWorld=function(id,q){const want=id==='mosque'&&!!save.race.free;
  if(!want){if(W&&W.journey)W.id='journey';return bw(id,q);}
  if(W&&W.journey&&W.id==='mosque'&&W.detail===q.detail&&W.max===(q.name==='Ultra')&&W.rev===!!save.race.rev&&W.east===(+save.race.east||0)&&W.real===(!!save.race.real&&!+save.race.east))return;
  if(W&&W.id==='mosque')W.id='journey';bw(id,q);extend(q);};
 const sm=sim;sim=function(dt){sm(dt);if(game.on&&W.journey)stream(P.s);};
 // البداية من وهران
 const place=()=>{const s=startS(),lat=(W.lanes||[2.9])[0],r=roadAt(s,lat);P.s=s;P.lat=lat;P.y=r.y;P.idx=r.i;P.st.x=r.x;P.st.z=r.z;P.st.psi=camYaw=r.yaw;stream(s,true);return s;};
 const it=initTraffic;initTraffic=function(n,from){if(W.journey&&W.rev)from=place();it(n,from);};
 const fin=finish;finish=function(){fin();if(W.journey&&W.rev&&game.on)place();};
 // زر الرجعة في شاشة الإعداد
 window.journeyInfo=()=>J;window.journeyStream=s=>stream(s,true);
}
