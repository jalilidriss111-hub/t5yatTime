'use strict';
// ===== طريق 12: طريق الجامع الأعظم (المحمدية). أربعة مسارات في كل اتجاه، بلا نهاية =====
{const L=3200,COP=3,X0=850,HW=17.5;
 const g=(z,c,w)=>Math.exp(-(((z-c)/w)**2));
 // مستقيم أمام الجامع، ومنعرجات خفيفة بعده
 const cx=z=>{const f=((z%L)+L)%L;return X0+40*g(f,1900,220)-48*g(f,2450,180)+22*g(f,2850,140);};
 TRACKDATA.mosque={nx:0,nz:0,cell:16,k:'',path:Array.from({length:81},(_,i)=>[cx(i*L/80),i*L/80])};
 TRACKS.push({id:'mosque',name:'طريق '+(TRACKS.length+1),diff:2,desc:'طريق الجامع الأعظم: أربعة مسارات في كل اتجاه، بلا نهاية',free:1,loop:1});
 function build(q){
  const info=TRACKS.find(t=>t.id==='mosque'),P=[],Y=[],Tn=[],Nr=[],N=L*COP/4+1;
  for(let i=0;i<N;i++){const z=i*4,d=(cx(z+1)-cx(z-1))/2,l=Math.hypot(d,1);P.push([cx(z),z]);Y.push(0);Tn.push([d/l,1/l]);Nr.push([-1/l,d/l]);}
  const chunks=[],ch=(z,l='b')=>{const k=Math.max(0,Math.min(L/160-1,(z/160)|0));return(chunks[k]||(chunks[k]={b:new Builder(),t:new Builder(),h:new Builder()}))[l];};
  let seed=77;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const pt=(lat,y,s)=>[cx(s)-lat,y>0&&y<1?y*2.2:y,s];
  const flat=(b,l0,l1,s0,s1,y,col,m)=>b.quad(pt(l0,y,s0),pt(l1,y,s0),pt(l1,y,s1),pt(l0,y,s1),col,m);
  const box=(b,lat,y,s,hl,h,hs,col,m,ang)=>b.box(cx(s)-lat,y,s,hl,h,hs,col,m,ang||0);
  // ---- الأرض والبحر والوادي ----
  const RS=120; // وادي الحراش
  for(let z=0;z<L;z+=40){const b=ch(z),gc=[[.34,.5,.22],[.37,.53,.23],[.32,.47,.2]][(z/40)%3],river=z>=RS-40&&z<RS+40;
   if(river){flat(b,-330,460,z,z+40,-.04,[.12,.3,.42],7);}
   else{flat(b,-330,-22,z,z+40,-.06,gc,3);flat(b,22,460,z,z+40,-.06,gc,3);}
   flat(b,460,1200,z,z+40,-.06,river?[.12,.3,.42]:[.6,.55,.44],river?7:0);
   flat(b,-22,22,z,z+40,-.07,gc,3);flat(b,-352,-330,z,z+40,-.05,[.78,.7,.52],0);flat(b,-1100,-352,z,z+40,-.08,[.07,.3,.48],7);}
  // ---- الطريق ----
  for(let i=0;i<L/4;i++){const j=i+1,z=P[i][1],b=ch(z);
   const at=(k,o,y)=>[P[k][0]+Nr[k][0]*o,y,P[k][1]+Nr[k][1]*o],band=(u,v,y,col,m)=>b.quad(at(i,u,y),at(i,v,y),at(j,v,y),at(j,u,y),col,m);
   band(-HW,HW,0,[.2,.21,.24],1);
   for(const s of[-1,1]){band(s*.75,s*.98,.02,[.96,.75,.15],9);band(s*16.55,s*16.8,.02,[.93,.93,.9],9);
    if(i%3<2)for(const o of[4.85,8.75,12.65])band(s*(o-.11),s*(o+.11),.02,[.93,.93,.9],9);
    band(s*HW,s*(HW+2),-.01,[.36,.36,.38],10);
    for(const[y0,y1]of[[.45,.7],[.82,1.02]])b.quad(at(i,s*(HW-.1),y0),at(j,s*(HW-.1),y0),at(j,s*(HW-.1),y1),at(i,s*(HW-.1),y1),[.74,.77,.81],10);
    const p=at(i,s*(HW-.03),0);b.box(p[0],0,p[2],.07,1,.07,[.4,.42,.46],10);
    b.quad(at(i,s*.42,0),at(j,s*.42,0),at(j,s*.17,.9),at(i,s*.17,.9),i%2?[.73,.72,.68]:[.69,.68,.65],0);}
   band(-.17,.17,.9,[.8,.79,.75],0);}
  // ---- النخيل والأعمدة ----
  const palm=(lat,s,k)=>{const b=ch(s,'t'),x=cx(s)-lat,h=6.5*k;b.box(x,-.1,s,.16*k,h,.16*k,[.45,.35,.22],0);
   for(let a=0;a<7;a++){const u=a/7*6.283+rnd(),r=2.6*k,m=[x+Math.cos(u)*r*.55,h+.5,s+Math.sin(u)*r*.55],e=[x+Math.cos(u)*r,h-.7,s+Math.sin(u)*r];
    b.tri([x,h,s],[m[0]-Math.sin(u)*.5,m[1],m[2]+Math.cos(u)*.5],e,[.16,.42,.16],8);b.tri([x,h,s],e,[m[0]+Math.sin(u)*.5,m[1],m[2]-Math.cos(u)*.5],[.2,.48,.18],8);}};
  const PALMS=[5,8,11,16][q.detail];
  for(let s=10;s<L;s+=[34,28,22,18][q.detail]){if(Math.abs(s-RS)<50)continue;palm(21.5,s,.9+rnd()*.25);if((s/2|0)%2)palm(-21.5,s,.9+rnd()*.2);}
  const lamps=[];
  for(let s=20,n=0;s<L;s+=40,n++){const b=ch(s);for(const sd of[-1,1]){box(b,sd*19.3,0,s,.1,9,.1,[.6,.62,.66],10);box(b,sd*18.5,8.9,s,.9,.12,.12,[.6,.62,.66],10);
    box(b,sd*17.6,8.75,s,.3,.14,.18,[1,.85,.55],6);lamps.push({p:pt(sd*17.6,8.7,s),i:n,g:0});}}
  // ---- جسور المشاة بالصاري المائل ----
  const foot=s=>{const b=ch(s),w=[.92,.93,.94];box(b,0,7.4,s,40,.5,2,w,10);box(b,0,7.9,s-1.9,40,.9,.08,[.75,.8,.86],10);box(b,0,7.9,s+1.9,40,.9,.08,[.75,.8,.86],10);
   for(const sd of[-1,1])box(b,sd*40,0,s,1.2,7.4,2,[.8,.79,.75],0);
   const q_=(a,c,d,e,col)=>b.quad(a,c,d,e,col,10),base=(l,y)=>pt(l,y,s);
   q_(base(-24,7.9),base(-22.6,7.9),base(-33.4,27),base(-34.2,27),w);
   for(const t of[-12,0,12,26])b.tri(base(-33.8,26.6),base(t,8.4),base(t+.25,8.4),[.85,.87,.9],10);};
  foot(420);foot(940);
  // ---- محوّل الطريق: جسر علوي وحلقات ----
  for(const s of[330,1220]){const b=ch(s),c=[.66,.65,.62];
   for(const d of[-1,1]){b.quad(pt(d*62,8.05,s-6),pt(d*62,8.05,s+6),pt(d*150,.2,s+6),pt(d*150,.2,s-6),[.3,.31,.34],10);
     b.quad(pt(d*150,.2,s-6),pt(d*150,.2,s+6),pt(d*300,.2,s+6),pt(d*300,.2,s-6),[.3,.31,.34],10);
     for(let a=0;a<20;a++){const u=a/20*6.283,v=(a+1)/20*6.283,r=(R,t,y)=>pt(d*276+Math.cos(t)*R,y,s+Math.sin(t)*R);b.quad(r(16,u,.24),r(16,v,.24),r(26,v,.24),r(26,u,.24),[.27,.28,.31],10);b.quad(r(0,u,.26),r(0,v,.26),r(14,v,.26),r(14,u,.26),[.3,.52,.2],3);}}box(b,0,7.2,s,62,.9,6,c,0);for(const o of[-5.8,5.8])box(b,0,8.1,s+o,62,.8,.15,[.8,.8,.78],0);
   for(const l of[-58,-21,0,21,58])box(b,l,0,s,l?1:.14,7.2,3,c,0);
   for(const sd of[-1,1])for(let a=0;a<28;a++){const u=a/28*6.283,v=(a+1)/28*6.283,ring=(r,t,y)=>pt(sd*66+Math.cos(t)*r,y,s+Math.sin(t)*r);
     b.quad(ring(36,u,.03),ring(36,v,.03),ring(44,v,.03),ring(44,u,.03),[.22,.23,.26],1);b.quad(ring(0,u,.02),ring(0,v,.02),ring(30,v,.02),ring(30,u,.02),[.33,.55,.2],3);}}
  // ================= محيط الجامع حسب صور الخريطة =================
  const area=(l0,l1,s0,s1,y,col,m)=>{for(let s=s0;s<s1;s+=80){const e=Math.min(s1,s+80);flat(ch(s),l0,l1,s,e,y,col,m||0);}};
  const line=(l0,s0,l1,s1,w,y,col,m)=>{const dl=l1-l0,ds=s1-s0,n=Math.hypot(dl,ds)||1,parts=Math.ceil(n/60);for(let k=0;k<parts;k++){const a=k/parts,c=(k+1)/parts,A=[l0+dl*a,s0+ds*a],B=[l0+dl*c,s0+ds*c],ol=-ds/n*w/2,os=dl/n*w/2;
    ch(A[1]).quad(pt(A[0]+ol,y,A[1]+os),pt(B[0]+ol,y,B[1]+os),pt(B[0]-ol,y,B[1]-os),pt(A[0]-ol,y,A[1]-os),col,m||0);}};
  const ring=(l,s,r0,r1,y,col,m,n=20)=>{const b=ch(s),p=(r,a)=>pt(l+Math.cos(a/n*6.283)*r,y,s+Math.sin(a/n*6.283)*r);for(let a=0;a<n;a++)b.quad(p(r0,a),p(r0,a+1),p(r1,a+1),p(r1,a),col,m||0);};
  const ROAD=[.27,.28,.31],PAVE=[.82,.76,.62],GRASS=[.25,.45,.18],SOIL=[.64,.53,.38],DUST=[.66,.6,.5];
  const WALL=[[.95,.93,.88],[.9,.83,.68],[.97,.96,.93],[.86,.72,.56],[.93,.87,.76],[.8,.8,.82]],TOP=[[.72,.33,.2],[.62,.28,.18],[.78,.75,.7],[.6,.58,.55],[.7,.42,.26],[.86,.84,.8]];
  const bush=(l,s,k)=>{if(q.detail<1&&rnd()<.5)return;const b=ch(s,'t'),x=cx(s)-l,col=[.14+rnd()*.08,.33+rnd()*.12,.14];for(let a=0;a<5;a++){const u=a/5*6.283,v=(a+1)/5*6.283,r=2.6*k;b.tri([x+Math.cos(u)*r,1,s+Math.sin(u)*r],[x+Math.cos(v)*r,1,s+Math.sin(v)*r],[x,4.6*k,s],col,8);}};
  // عمارة أو دار كبيرة: جدران، شرائط نوافذ، وسقف قرميد أو سطح
  const house=(l,s,hl,hs,h,k)=>{const b=ch(s,'h'),x=cx(s)-l,col=WALL[k%6],roof=TOP[(k*5+1)%6],red=roof[0]>roof[1]*1.4&&h<14;
   const c=[[x-hl,s-hs],[x+hl,s-hs],[x+hl,s+hs],[x-hl,s+hs]],v=(p,y)=>[p[0],y,p[1]];
   for(let e=0;e<4;e++){const a=c[e],d=c[(e+1)%4];b.quad(v(a,0),v(d,0),v(d,h),v(a,h),col,0);
     const o=[[0,-.08],[.08,0],[0,.08],[-.08,0]][e],w=(t,y)=>[a[0]+(d[0]-a[0])*t+o[0],y,a[1]+(d[1]-a[1])*t+o[1]];
     for(let y=2;y+1.4<h-.4;y+=3.3)b.quad(w(.08,y),w(.92,y),w(.92,y+1.35),w(.08,y+1.35),[.22,.28,.36],16);}
   if(red){const r0=[x-hl*.55,h+3,s],r1=[x+hl*.55,h+3,s];b.quad(v(c[0],h),v(c[1],h),r1,r0,roof,0);b.quad(v(c[2],h),v(c[3],h),r0,r1,roof,0);b.tri(v(c[1],h),v(c[2],h),r1,roof,0);b.tri(v(c[3],h),v(c[0],h),r0,roof,0);}
   else{b.quad(v(c[0],h),v(c[1],h),v(c[2],h),v(c[3],h),roof,0);b.box(x+hl*.3,h,s-hs*.3,2,1.8,2,[.7,.68,.64],0);b.box(x-hl*.4,h,s+hs*.3,1,1,1,[.9,.9,.92],0);}};
  // حي سكني: قطع متلاصقة تفصلها شوارع
  const district=(l0,l1,s0,s1,o={})=>{const sd=Math.sign(l0+l1),a=Math.min(Math.abs(l0),Math.abs(l1)),z=Math.max(Math.abs(l0),Math.abs(l1)),CW=o.w||38,CD=o.d||34;
   area(Math.min(l0,l1),Math.max(l0,l1),s0,s1,.02,o.ground||DUST);
   for(let l=a;l<=z;l+=CW*2)line(sd*l,s0,sd*l,s1,7,.1,ROAD,10);
   for(let s=s0;s<=s1;s+=CD*3)line(l0,s,l1,s,7,.1,ROAD,10);
   for(let l=a+CW/2+2;l<z-10;l+=CW)for(let s=s0+CD/2+2;s<s1-10;s+=CD){if(Math.abs(s-RS)<60||rnd()<(o.gap||.07)+(q.detail<1?.35:0)){bush(sd*l,s,1.3);continue;}
     house(sd*(l+rnd()*3),s+rnd()*3,CW*.31+rnd()*CW*.11,CD*.3+rnd()*CD*.1,(o.h||8)+rnd()*(o.v||8),(rnd()*60)|0);if(rnd()<.35)bush(sd*(l+CW*.45),s+CD*.45,.8);}};
  // ---- الجهة الجنوبية (جهة الجامع) ----
  line(252,100,252,1600,14,.14,ROAD,10);                 // شارع أحمد عزوز
  district(265,640,-0,480,{});district(265,640,480,1000,{h:7,v:6});district(265,640,1000,1600,{});
  if(q.detail>0)district(660,900,200,1500,{w:52,d:46,h:12,v:10,gap:.15});
  district(34,240,1150,1600,{h:9,v:9});
  // الملعب (أول نوفمبر) وساحة المتحف
  {const l=150,s=235;area(30,240,165,300,.02,PAVE);ring(l,s,0,30,.08,[.24,.5,.2],0,24);ring(l,s,32,46,.12,[.7,.32,.22],0,28);for(const sd of[-1,1]){box(ch(s,'h'),l+sd*58,0,s,6,7,38,[.86,.85,.82],0);box(ch(s,'h'),l+sd*54,0,s,3,3.5,34,[.2,.4,.7],0);}}
  area(30,240,360,470,.02,PAVE);for(let l=55;l<230;l+=44)for(const s of[390,440]){area(l-16,l+16,s-18,s+18,.1,GRASS,3);bush(l,s,1.2);}
  // حديقة جامع الجزائر شرق المسجد: ممرات دائرية ومائلة
  area(30,240,925,1145,.02,GRASS,3);
  for(const[l,s,r]of[[90,985,34],[175,1050,42],[85,1095,28]]){ring(l,s,r-3,r,.1,PAVE);ring(l,s,r*.45,r*.45+2.4,.1,PAVE);ring(l,s,0,5,.12,[.2,.45,.65],7);for(let a=0;a<8;a++){const u=a/8*6.283;line(l+Math.cos(u)*r*.45,s+Math.sin(u)*r*.45,l+Math.cos(u)*r,s+Math.sin(u)*r,2,.14,PAVE);}}
  line(34,930,235,1140,6,.18,PAVE);line(235,930,34,1140,6,.18,PAVE);
  for(let n=0;n<[50,80,120,160][q.detail];n++)bush(36+rnd()*195,930+rnd()*210,.7+rnd()*.5);
  // ---- الجهة الشمالية (البحر) ----
  line(-312,0,-312,L,12,.14,ROAD,10);                    // طريق العقيد مناني بمحاذاة البحر
  // الحديقة العربية: أرضية فاتحة وأشكال هندسية
  area(-296,-30,368,872,.02,PAVE);
  for(let l=-266,i=0;l<=-60;l+=68,i++)for(let s=404,j=0;s<=840;s+=72,j++){const b=ch(s);
    if(l===-198&&(s===548||s===692)){ring(l,s,24,29,.1,GRASS,3,24);ring(l,s,15,19,.1,[.55,.42,.28]);ring(l,s,0,9,.12,[.18,.45,.68],7);for(let a=0;a<8;a++){const u=a/8*6.283;line(l+Math.cos(u)*9,s+Math.sin(u)*9,l+Math.cos(u)*32,s+Math.sin(u)*32,2.4,.16,[.93,.9,.82]);}continue;}
    const D=(r,y,col,m)=>b.quad(pt(l-r,y,s),pt(l,y,s-r),pt(l+r,y,s),pt(l,y,s+r),col,m||0),Sq=(r,y,col,m)=>flat(b,l-r,l+r,s-r,s+r,y,col,m||0);
    if((i+j)%2){Sq(23,.1,GRASS,3);D(23,.18,PAVE);D(14,.26,GRASS,3);D(5,.34,[.6,.34,.22]);}
    else{D(32,.1,[.6,.34,.22]);D(27,.18,GRASS,3);Sq(12,.26,PAVE);D(10,.34,[.2,.42,.18],3);}
    for(const[a,c]of[[-27,-29],[27,-29],[-27,29],[27,29]])bush(l+a,s+c,.55);}
  for(const l of[-232,-164,-96])line(l,370,l,870,5,.4,[.92,.88,.77]);
  for(let s=368;s<=872;s+=72)line(-296,s,-30,s,5,.4,[.92,.88,.77]);
  // مسبح خليل وحدائق الوادي
  area(-296,-30,166,300,.02,[.5,.55,.3],3);
  for(const[l,s,r]of[[-150,215,24],[-108,240,17]]){ring(l,s,r,r+8,.1,PAVE);ring(l,s,0,r,.16,[.16,.6,.8],7);}
  line(-34,175,-290,295,4,.22,PAVE);line(-290,175,-40,295,4,.22,PAVE);ring(-235,240,20,24,.24,PAVE);
  for(let n=0;n<60;n++)bush(-40-rnd()*250,170+rnd()*125,.6+rnd()*.5);
  for(let k=0;k<3;k++)house(-205-k*34,180,14,9,8,5);
  // الباركينغ الكبير
  area(-296,-30,885,1150,.02,[.36,.36,.39],10);
  for(let s=900,r=0;s<1140;s+=17,r++){line(-288,s,-40,s,.35,.1,[.9,.9,.86],9);for(let l=-284;l<-44;l+=6.5)if(rnd()<.45)box(ch(s,'h'),l,0,s+4,1.1,1.5,2.4,[[.93,.93,.95],[.2,.22,.26],[.72,.1,.1],[.15,.3,.62],[.6,.62,.65]][(rnd()*5)|0],10,0);
    if(r%4===3)for(let l=-270;l<-50;l+=26)bush(l,s+10,.55);}
  // مدينة الملاهي
  for(const[l,s,c]of[[-250,1180,[.9,.2,.2]],[-205,1205,[.95,.75,.1]],[-160,1172,[.15,.5,.85]],[-120,1200,[.2,.7,.4]]]){area(l-20,l+20,s-20,s+20,.06,PAVE);const b=ch(s,'h'),x=cx(s)-l;for(let a=0;a<10;a++){const u=a/10*6.283,v=(a+1)/10*6.283;b.tri([x+Math.cos(u)*12,5,s+Math.sin(u)*12],[x+Math.cos(v)*12,5,s+Math.sin(v)*12],[x,10,s],a%2?c:[.97,.97,.95],0);}for(const d of[-7,7])b.box(x+d,0,s,.4,5,.4,[.8,.8,.82],0);}
  // أراض ترابية ومخازن بيضاء في صفوف
  area(-296,-30,1230,1600,.02,SOIL);
  for(let s=1262,j=0;s<1590;s+=62,j++){line(-290,s+31,-40,s+31,7,.1,ROAD,10);for(let l=-255;l<-60;l+=92){if(rnd()<.15)continue;house(l,s,34,13,7+rnd()*3,j%3===0?5:2);}}
  // الحي البعيد شرقا وغربا (استمرار المدينة)
  district(-296,-34,0,70,{});district(34,240,0,70,{});
  district(34,250,1600,3200,{h:9,v:12,gap:.12});district(-296,-34,1600,3200,{h:8,v:10,gap:.3,ground:SOIL});
  if(q.detail>0)district(265,640,1600,3200,{w:52,d:46,h:9,v:12});
  const mk=b=>{if(!b.n)return null;const m=b.mesh();flatNormals(m,b);return m;};
  const land=mk(mosque(cx));
  const base=chunks.map((c,k)=>({x:cx(k*160+80),z:k*160+80,m:mk(c.b),mt:mk(c.t),mh:mk(c.h)})),list=[],all=[],n1=L/40;
  for(let c=0;c<COP;c++){const M=T(0,0,c*L);for(const o of base)list.push({x:o.x,z:o.z+c*L,m:o.m,mt:o.mt,mh:o.mh,M});
   list.push({x:X0-110,z:640+c*L,m:land,M,land:1});for(const l of lamps)all.push({p:[l.p[0],l.p[1],l.p[2]+c*L],i:l.i+c*n1,g:0});}
  W={id:'mosque',period:L,detail:q.detail,info,P,Y,T:Tn,Nr,N,chunks:list,lamps:all,bumps:[],len:L*COP,lanes:[2.9,6.8,10.7,14.6],hi:16.3,nocp:1,far:1700};
 }
 // ======== الجامع الأعظم ========
 function mosque(cx){
  const b=new Builder(),X=cx(640);
  const pt=(lat,y,s)=>[X-lat,y>0&&y<1?y*2.2:y,s],box=(lat,y,s,hl,h,hs,col,m)=>b.box(X-lat,y,s,hl,h,hs,col,m||14);
  const flat=(l0,l1,s0,s1,y,col,m)=>b.quad(pt(l0,y,s0),pt(l1,y,s0),pt(l1,y,s1),pt(l0,y,s1),col,m||14);
  const STONE=[.9,.84,.72],LIGHT=[.95,.92,.84],TRIM=[.8,.7,.52],DARK=[.34,.29,.22],GOLD=[.93,.72,.28],GOLD2=[.68,.49,.15],GLASS=[.34,.46,.58];
  // الساحة المبلطة
  flat(30,235,470,915,.04,[.7,.66,.57],0);
  // صف أعمدة على محيط مستطيل مع سقف
  const colonnade=(l0,l1,s0,s1,y,h,step,r,col,roofW)=>{for(let s=s0;s<=s1+.1;s+=step)for(const l of[l0,l1])box(l,y,s,r,h,r,col);
    for(let l=l0+step;l<l1-.1;l+=step)for(const s of[s0,s1])box(l,y,s,r,h,r,col);
    for(const l of[l0,l1])box(l,y+h,(s0+s1)/2,roofW,1.6,(s1-s0)/2+roofW,LIGHT);for(const s of[s0,s1])box((l0+l1)/2,y+h,s,(l1-l0)/2+roofW,1.62,roofW,LIGHT);};
  // ١. المبنى الأمامي ذو الأعمدة البيضاء تحت المئذنة
  box(110,0,515,66,1.2,27,TRIM);box(110,1.2,515,56,13,17,[.5,.45,.36]);colonnade(48,172,492,538,1.2,13.5,6.2,.55,LIGHT,2.4);box(110,16.3,515,60,1,21,STONE);
  // ٢. المئذنة: ٢٦٥ مترا
  {const l=72,s=545;box(l,0,s,19,14,19,STONE);colonnade(l-19,l+19,s-19,s+19,14,7,6.3,.5,LIGHT,1.2);
   box(l,14,s,13,212,13,STONE);
   // الشريط الغائر الداكن في كل وجه مع النوافذ
   for(const[dl,ds,hl,hs]of[[13.05,0,.12,4],[-13.05,0,.12,4],[0,13.05,4,.12],[0,-13.05,4,.12]]){box(l+dl,30,s+ds,hl,184,hs,[.5,.4,.26]);
     for(let y=42;y<205;y+=27)box(l+dl*1.012,y,s+ds*1.012,hl,9,hs,DARK,16);
     const o=dl?[[dl,-6.2],[dl,6.2]]:[[-6.2,ds],[6.2,ds]];for(const[a,c]of o)box(l+a*1.006,22,s+c*1.006,dl?.1:.5,198,dl?.5:.1,TRIM);}
   for(const[y,r]of[[86,13.6],[160,13.6],[226,14.6]])box(l,y,s,r,2,r,TRIM);
   // رأس زجاجي
   box(l,228,s,12.6,30,12.6,GLASS,15);for(const a of[-12.7,-4.2,4.2,12.7])for(const c of[-12.7,12.7]){box(l+a,228,s+c,.28,30,.28,TRIM,15);box(l+c,228,s+a,.28,30,.28,TRIM,15);}
   box(l,258,s,13.4,1.6,13.4,TRIM);box(l,259.6,s,9,3,9,STONE);box(l,262.6,s,.35,9,.35,GOLD,15);}
  // ٣. صحن المسجد: أروقة مقوّسة حول ساحة بيضاء
  flat(55,170,575,690,.1,[.86,.83,.76],0);
  for(let l=67;l<165;l+=14)for(let s=587;s<685;s+=14)flat(l-2,l+2,s-2,s+2,.14,TRIM);
  colonnade(55,170,575,690,0,14,5.6,.42,LIGHT,4.5);colonnade(63,162,583,682,0,14,5.6,.3,LIGHT,.8);
  // ٤. قاعة الصلاة
  {const l=112,s=765;box(l,0,s,74,2,74,TRIM);box(l,2,s,56,27,56,STONE);
   colonnade(l-66,l+66,s-66,s+66,2,24,7.3,.85,LIGHT,3);
   // مدخل مرتفع ونوافذ طولية
   for(let o=-48;o<=48;o+=8){box(l-56.1,7,s+o,.14,17,1.1,DARK,16);box(l+56.1,7,s+o,.14,17,1.1,DARK,16);box(l+o,7,s-56.1,1.1,17,.14,DARK,16);box(l+o,7,s+56.1,1.1,17,.14,DARK,16);}
   box(l,29,s,44,13,44,STONE);box(l,42,s,45.5,1.4,45.5,TRIM);box(l,43.4,s,33,6,33,LIGHT);
   for(let o=-30;o<=30;o+=6){for(const d of[-44.1,44.1]){box(l+d,32,s+o*1.3,.12,7,1.4,DARK,16);box(l+o*1.3,32,s+d,1.4,7,.12,DARK,16);}}
   // رقبة القبة
   const ring=(r,y,a,n)=>pt(l+Math.cos(a/n*6.283)*r,y,s+Math.sin(a/n*6.283)*r);
   for(let a=0;a<32;a++){b.quad(ring(27,49.4,a,32),ring(27,49.4,a+1,32),ring(27,57,a+1,32),ring(27,57,a,32),a%2?STONE:DARK,a%2?14:16);
     b.quad(ring(28.5,57,a,32),ring(28.5,57,a+1,32),ring(25,58.5,a+1,32),ring(25,58.5,a,32),GOLD,15);}
   // القبة الذهبية المشبكة
   const N=32,M=10,R=25,H=27,dome=(i,j)=>{const t=j/M*1.5708*.985;return ring(R*Math.cos(t),58.5+H*Math.sin(t),i,N);};
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){const c=(i+j)%2?GOLD:GOLD2,a=dome(i,j),d=dome(i+1,j),e=dome(i+1,j+1),f=dome(i,j+1),m=ring(R*Math.cos((j+.5)/M*1.546)*1.012,58.5+H*Math.sin((j+.5)/M*1.546),i+.5,N);
     b.tri(a,d,m,c,15);b.tri(d,e,m,[1,.85,.45],15);b.tri(e,f,m,c,15);b.tri(f,a,m,[.56,.4,.12],15);}
   box(l,85,s,1.6,3,1.6,GOLD,15);box(l,88,s,.3,8,.3,GOLD,15);}
  // ٥. الحديقة بمساراتها ومهبط المروحيات
  flat(40,190,848,912,.06,[.24,.42,.18],3);
  const path=(a0,s0,a1,s1)=>{const dx=a1-a0,dz=s1-s0,l=Math.hypot(dx,dz),ox=-dz/l*1.3,oz=dx/l*1.3;b.quad(pt(a0+ox,.1,s0+oz),pt(a1+ox,.1,s1+oz),pt(a1-ox,.1,s1-oz),pt(a0-ox,.1,s0-oz),LIGHT,14);};
  for(let l=40;l<190;l+=50){path(l,848,l+50,912);path(l,912,l+50,848);}path(40,880,190,880);
  for(let a=0;a<24;a++){const u=a/24*6.283,v=(a+1)/24*6.283,c=(r,t)=>pt(210+Math.cos(t)*r,.12,880+Math.sin(t)*r);b.tri(c(0,0),c(18,u),c(18,v),[.55,.56,.58],0);b.quad(c(13,u),c(13,v),c(14.5,v),c(14.5,u),[.96,.96,.92],14);}
  // ٦. المباني الإدارية والمكتبة خلف الصحن
  for(const[l,s,hl,hs,h]of[[206,590,20,30,17],[206,660,20,30,21],[206,750,22,44,19],[206,830,18,24,13]]){box(l,0,s,hl,h,hs,LIGHT);
    for(let o=-hs+3;o<hs-1;o+=5.5){box(l-hl-.1,3,s+o,.12,h-5,1.2,DARK,16);}box(l,h,s,hl+1.5,1.2,hs+1.5,STONE);}
  // سور الحديقة المنخفض من جهة الطريق
  for(let s=480;s<915;s+=12)box(29,0,s,.3,1.3,5,TRIM);
  return b;}
 const bw=buildWorld;buildWorld=function(id,q){if(id!=='mosque')return bw(id,q);if(W&&W.id===id&&W.detail===q.detail)return;
  if(W){const seen=new Set();W.chunks.forEach(c=>{for(const m of[c.m,c.mt,c.mh])if(m&&!seen.has(m)){seen.add(m);freeMesh(m);}});}build(q);};
}
