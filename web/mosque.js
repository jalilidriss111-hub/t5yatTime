'use strict';
// ===== طريق 12: طريق الجامع الأعظم (المحمدية). أربعة مسارات في كل اتجاه، بلا نهاية =====
{const L=3200,COP=3,X0=850,HW=21.5;
 // كل ما هو خارج الطريق يبتعد 4 م لإفساح الوسط العريض
 const off=l=>l+Math.sign(l)*4;
 const coast=z=>-362+18*Math.sin(z*5*6.28318/L)+9*Math.sin(z*11*6.28318/L+1.7);
 const g=(z,c,w)=>Math.exp(-(((z-c)/w)**2));
 // مستقيم أمام الجامع، ومنعرجات خفيفة بعده
 const cx=z=>{const f=((z%L)+L)%L;return X0+40*g(f,1900,220)-48*g(f,2450,180)+22*g(f,2850,140);};
 TRACKDATA.mosque={nx:0,nz:0,cell:16,k:'',path:Array.from({length:81},(_,i)=>[cx(i*L/80),i*L/80])};
 TRACKS.push({id:'mosque',name:'طريق '+(TRACKS.length+1),diff:2,desc:'طريق الجامع الأعظم: أربعة مسارات في كل اتجاه. التجوال الحر: حتى وهران',free:1,loop:1});
 function build(q){
  const info=TRACKS.find(t=>t.id==='mosque'),P=[],Y=[],Tn=[],Nr=[],N=L*COP/4+1;
  for(let i=0;i<N;i++){const z=i*4,d=(cx(z+1)-cx(z-1))/2,l=Math.hypot(d,1);P.push([cx(z),z]);Y.push(0);Tn.push([d/l,1/l]);Nr.push([-1/l,d/l]);}
  const chunks=[],ch=(z,l='b')=>{const k=Math.max(0,Math.min(L/160-1,(z/160)|0));return(chunks[k]||(chunks[k]={b:new Builder(),t:new Builder(),h:new Builder()}))[l];};
  let seed=77;const MAX=q.name==='Ultra',D_=MAX?3:q.detail;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const pt=(lat,y,s)=>[cx(s)-off(lat),y>0&&y<1?y*2.2:y,s];
  const flat=(b,l0,l1,s0,s1,y,col,m)=>b.quad(pt(l0,y,s0),pt(l1,y,s0),pt(l1,y,s1),pt(l0,y,s1),col,m);
  const box=(b,lat,y,s,hl,h,hs,col,m,ang)=>b.box(cx(s)-off(lat),y,s,hl,h,hs,col,m,ang||0);
  // ---- الأرض والبحر والوادي ----
  const RS=120; // وادي الحراش
  for(let z=0;z<L;z+=40){const b=ch(z),gc=[[.34,.5,.22],[.37,.53,.23],[.32,.47,.2]][(z/40)%3],river=z>=RS-40&&z<RS+40;
   if(river){flat(b,-330,460,z,z+40,-.04,[.12,.3,.42],7);}
   else{flat(b,-330,-22,z,z+40,-.06,gc,3);flat(b,22,460,z,z+40,-.06,gc,3);}
   flat(b,460,1200,z,z+40,-.06,river?[.12,.3,.42]:[.6,.55,.44],river?7:0);
   flat(b,-22,22,z,z+40,-.07,gc,3);const u=coast(z),v2=coast(z+40);b.quad(pt(u,-.05,z),pt(-330,-.05,z),pt(-330,-.05,z+40),pt(v2,-.05,z+40),river?[.12,.3,.42]:[.8,.72,.54],river?7:0);b.quad(pt(-1100,-.08,z),pt(u,-.08,z),pt(v2,-.08,z+40),pt(-1100,-.08,z+40),[.07,.3,.48],7);}
  // صخور الشاطئ ولسان صخري
  const rock=(l,s,k)=>{const g_=.42+rnd()*.2;ch(s).box(cx(s)-off(l),-.3,s,1.5*k,.9+rnd()*1.1*k,1.8*k,[g_,g_*.97,g_*.92],0,rnd()*3);};
  for(let s=4;s<L;s+=[16,11,8,6.5][q.detail]){if(Math.abs(s-RS)<42)continue;rock(coast(s)+rnd()*4-1,s,.8+rnd()*.7);}
  for(let d=0;d<90;d+=4){rock(coast(1040)-d,1040+d*.25+rnd()*2,1.5);rock(coast(1040)-d,1045+d*.25,1.1);}
  // ---- الطريق ----
  for(let i=0;i<L/4;i++){const j=i+1,z=P[i][1],b=ch(z);
   const at=(k,o,y)=>[P[k][0]+Nr[k][0]*o,y,P[k][1]+Nr[k][1]*o],band=(u,v,y,col,m)=>b.quad(at(i,u,y),at(i,v,y),at(j,v,y),at(j,u,y),col,m);
   {const l=[0,.21,.24],r=[1,.21,.24],A=at(i,-HW,0),B=at(i,HW,0),C_=at(j,HW,0),D=at(j,-HW,0);b.v(A,l,19);b.v(B,r,19);b.v(C_,r,19);b.v(A,l,19);b.v(C_,r,19);b.v(D,l,19);}
   for(const s of[-1,1]){band(s*4.75,s*4.98,.02,[.96,.75,.15],9);band(s*20.55,s*20.8,.02,[.93,.93,.9],9);
    if(i%3<2)for(const o of[8.85,12.75,16.65])band(s*(o-.11),s*(o+.11),.02,[.93,.93,.9],9);
    band(s*HW,s*(HW+2),-.01,[.36,.36,.38],10);
    for(const[y0,y1]of[[.45,.7],[.82,1.02]])b.quad(at(i,s*(HW-.1),y0),at(j,s*(HW-.1),y0),at(j,s*(HW-.1),y1),at(i,s*(HW-.1),y1),[.74,.77,.81],10);
    const p=at(i,s*(HW-.03),0);b.box(p[0],0,p[2],.07,1,.07,[.4,.42,.46],10);
    band(s*3.9,s*4.2,.25,[.8,.79,.75],0);b.quad(at(i,s*4.2,0),at(j,s*4.2,0),at(j,s*4.2,.25),at(i,s*4.2,.25),[.7,.69,.65],0);}
   band(-3.9,3.9,.12,[.26,.45,.18],3);
   if(i%4===0){const m=at(i,0,0);for(let a=0;a<6;a++){const u=a/6*6.283,v=(a+1)/6*6.283,r=(t,d)=>[m[0]+Math.cos(t)*d*1.3,.2,m[2]+Math.sin(t)*d*2.6];b.quad(r(u,1),r(v,1),r(v,.55),r(u,.55),[.93,.91,.86],0);}}}
  // ---- النخيل والأعمدة ----
  const inStad=(l,s)=>l>68&&l<240&&s>164&&s<302;
  const palm=(lat,s,k)=>{if(inStad(lat,s))return;if(MAX)k*=1.3;const b=ch(s,'t'),x=cx(s)-off(lat),h=6.5*k;b.box(x,-.1,s,.16*k,h,.16*k,[.45,.35,.22],0);
   for(let a=0,N_=MAX?11:7;a<N_;a++){const u=a/N_*6.283+rnd(),r=2.6*k,m=[x+Math.cos(u)*r*.55,h+.5,s+Math.sin(u)*r*.55],e=[x+Math.cos(u)*r,h-.7,s+Math.sin(u)*r];
    b.tri([x,h,s],[m[0]-Math.sin(u)*.5,m[1],m[2]+Math.cos(u)*.5],e,[.16,.42,.16],8);b.tri([x,h,s],e,[m[0]+Math.sin(u)*.5,m[1],m[2]-Math.cos(u)*.5],[.2,.48,.18],8);}};
  const PALMS=[5,8,11,16][q.detail];
  for(let s=10;s<L;s+=[34,28,22,18][q.detail]){if(Math.abs(s-RS)<50)continue;palm(21.5,s,.9+rnd()*.25);if((s/2|0)%2)palm(-21.5,s,.9+rnd()*.2);}
  for(let s=24;s<L;s+=[40,30,24,20][q.detail]){if(Math.abs(s-RS)<50)continue;palm(0,s,.75+rnd()*.2);}
  const lamps=[];
  for(let s=20,n=0;s<L;s+=40,n++){const b=ch(s);for(const sd of[-1,1]){box(b,sd*19.3,0,s,.1,9,.1,[.6,.62,.66],10);box(b,sd*18.5,8.9,s,.9,.12,.12,[.6,.62,.66],10);
    box(b,sd*17.6,8.75,s,.3,.14,.18,[1,.85,.55],6);lamps.push({p:pt(sd*17.6,8.7,s),i:n,g:0});}}
  // ---- المحوّلات: كل منحدر يبدأ من حافة الطريق وينتهي على الجسر بنفس الارتفاع ----
  const IC=[330,1220],E=23,raw=(lat,y,s)=>[cx(s)-lat,y,s];
  const deckY=lat=>{const a=Math.abs(lat);return a<=32?7.6:a>=150?.2:7.6-(a-32)/118*7.4;};
  const ribbon=(pts,w,rail=true)=>{for(let i=0;i<pts.length-1;i++){const[a,c]=[pts[i],pts[i+1]],dl=c[0]-a[0],ds=c[2]-a[2],n=Math.hypot(dl,ds)||1,ol=-ds/n*w/2,os=dl/n*w/2,b=ch(Math.max(0,Math.min(L-1,a[2])));
    const v=(p,k,up=0)=>raw(p[0]+ol*k,p[1]+up,p[2]+os*k);
    b.quad(v(a,1),v(c,1),v(c,-1),v(a,-1),[.27,.28,.31],10);
    if(rail&&a[1]>.9)for(const k of[1,-1]){b.quad(v(a,k,-.7),v(c,k,-.7),v(c,k,.8),v(a,k,.8),[.78,.77,.73],0);}
    if(rail&&a[1]>2.5&&i%3===1&&Math.abs(a[0])>E+3)b.box(cx(a[2])-a[0],0,a[2],.8,a[1]-.3,.8,[.68,.67,.63],0);}};
  const many=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const bez=(p,q_,r,t)=>p*(1-t)*(1-t)+2*q_*(1-t)*t+r*t*t;
  for(const s0 of IC){
   ribbon(many(60,t=>{const l=-300+600*t;return[l,deckY(l),s0];}),13);
   for(const l of[-27,0,27])ch(s0).box(cx(s0)-l,0,s0,l?1:.2,6.9,3,[.68,.67,.63],0);
   for(const[sd,ds,loop]of[[1,1,1],[-1,-1,1],[1,-1,0],[-1,1,0]]){
    if(loop){const R=26;ribbon(many(30,t=>{const a=t*4.712;return[sd*(E+R-R*Math.cos(a)),.2+(deckY(E+R)-.2)*t,s0+ds*(6+R+R*Math.sin(a))];}),7);
      ribbon(many(20,t=>[sd*bez(E,E+68,E+98,t),.2+(deckY(E+98)-.2)*t*t,s0+ds*bez(125,95,6,t)]),7);
      const b=ch(s0+ds*32),c=(r,a)=>raw(sd*(E+R)+Math.cos(a)*r,.12,s0+ds*(6+R)+Math.sin(a)*r);for(let a=0;a<16;a++)b.tri(c(0,0),c(R-5,a/16*6.283),c(R-5,(a+1)/16*6.283),[.3,.5,.2],3);}
    else ribbon(many(20,t=>[sd*bez(E,E+8,E+64,t),.2+(deckY(E+64)-.2)*t,s0+ds*bez(105,14,6,t)]),7);}
   for(const d of[-1,1]){const b=ch(s0),c=(r,a)=>raw(d*276+Math.cos(a)*r,.3,s0+Math.sin(a)*r);
     for(let a=0;a<20;a++){const u=a/20*6.283,v=(a+1)/20*6.283;b.quad(c(14,u),c(14,v),c(27,v),c(27,u),[.27,.28,.31],10);b.tri(raw(d*276,.34,s0),raw(d*276+Math.cos(u)*13,.34,s0+Math.sin(u)*13),raw(d*276+Math.cos(v)*13,.34,s0+Math.sin(v)*13),[.3,.5,.2],3);}}}
  // ---- جسرا المشاة: صارٍ أبيض مائل من جهة البحر وحبال مروحية ----
  for(const s of[462,940]){const b=ch(s),w=[.93,.94,.95];
   b.box(cx(s),7.4,s,46,.45,2,w,10);for(const o of[-1.9,1.9])b.box(cx(s),7.85,s+o,46,.8,.07,[.72,.79,.86],10);
   for(const l of[-45,45])b.box(cx(s)-l,0,s,1,7.4,1.8,[.8,.79,.75],0);
   const foot=[-31,7.4],top=[-22,44];
   for(const o of[-.6,.6])b.quad(raw(foot[0]-1.1,foot[1],s+o),raw(foot[0]+1.1,foot[1],s+o),raw(top[0]+.4,top[1],s+o),raw(top[0]-.4,top[1],s+o),w,10);
   for(const t of[-14,-4,6,16,26,36])b.quad(raw(top[0],top[1]-.3,s),raw(t,7.9,s),raw(t+.22,7.9,s),raw(top[0]+.18,top[1]-.3,s),[.9,.91,.93],10);
   b.quad(raw(top[0],top[1]-.3,s),raw(-52,.3,s),raw(-51.7,.3,s),raw(top[0]+.2,top[1]-.3,s),[.9,.91,.93],10);}
  // ---- لوحات الاتجاه: النص العربي يُحوَّل إلى مربعات صغيرة مرة واحدة ----
  const sign=(s,lat0,wM,lines,bg,arrow)=>{const W_=112,H_=40,cv_=document.createElement('canvas');cv_.width=W_;cv_.height=H_;const g2=cv_.getContext('2d',{willReadFrequently:true});
   g2.fillStyle='#fff';g2.textAlign='center';g2.textBaseline='middle';g2.direction='rtl';lines.forEach((t,i)=>{g2.font=`bold ${i?11:15}px sans-serif`;g2.fillText(t,W_/2+(arrow?6:0),H_*(i+.6)/(lines.length+.2),W_-18);});
   if(arrow){g2.font='bold 18px sans-serif';g2.fillText(arrow,9,H_/2);}
   const d=g2.getImageData(0,0,W_,H_).data,k=wM/W_,y0=7.2,top=y0+H_*k,b=ch(s),q4=(a,c,y1,y2,col,dz)=>b.quad(raw(a,y1,s-dz),raw(c,y1,s-dz),raw(c,y2,s-dz),raw(a,y2,s-dz),col,9);
   q4(lat0-.15,lat0+wM+.15,y0-.15,top+.15,[.92,.92,.9],0);q4(lat0,lat0+wM,y0,top,bg,.04);
   for(let v=0;v<H_;v++)for(let u=0;u<W_;u++){if(d[(v*W_+u)*4+3]<110)continue;let e=u;while(e+1<W_&&d[(v*W_+e+1)*4+3]>=110)e++;q4(lat0+u*k,lat0+(e+1)*k,top-(v+1)*k,top-v*k,[1,1,1],.08);u=e;}};
  for(const s of[190,1080]){const b=ch(s);for(const l of[4.6,23])b.box(cx(s)-l,0,s+.3,.25,11,.25,[.6,.62,.66],10);b.box(cx(s)-13.8,10.9,s+.3,9.4,.3,.15,[.6,.62,.66],10);
   sign(s,5.6,9.6,['قسنطينة','مطار هواري بومدين','CONSTANTINE'],[.55,.25,.12],'↑');sign(s,16.4,6.2,['الحراش','EL HARRACH'],[.42,.45,.1],'↗');}
  // ---- أعلام على حافة الطريق من جهة البحر ----
  for(let s=560;s<=780;s+=20){const b=ch(s),l=-25.8;b.box(cx(s)-l,0,s,.09,9,.09,[.8,.81,.84],10);
   const f=(a,c,y1,y2,col)=>b.quad(raw(a,y1,s),raw(c,y1,s),raw(c,y2,s),raw(a,y2,s),col,8);
   f(l-1.5,l,7,9,[.93,.94,.93]);f(l-3,l-1.5,7,9,[0,.38,.2]);b.quad(raw(l-1.5,7.55,s-.05),raw(l-1.05,8,s-.05),raw(l-1.5,8.45,s-.05),raw(l-1.95,8,s-.05),[.82,.07,.1],8);}
  // ================= محيط الجامع حسب صور الخريطة =================
  const area=(l0,l1,s0,s1,y,col,m)=>{for(let s=s0;s<s1;s+=80){const e=Math.min(s1,s+80);flat(ch(s),l0,l1,s,e,y,col,m||0);}};
  const line=(l0,s0,l1,s1,w,y,col,m)=>{const dl=l1-l0,ds=s1-s0,n=Math.hypot(dl,ds)||1,parts=Math.ceil(n/60);for(let k=0;k<parts;k++){const a=k/parts,c=(k+1)/parts,A=[l0+dl*a,s0+ds*a],B=[l0+dl*c,s0+ds*c],ol=-ds/n*w/2,os=dl/n*w/2;
    ch(A[1]).quad(pt(A[0]+ol,y,A[1]+os),pt(B[0]+ol,y,B[1]+os),pt(B[0]-ol,y,B[1]-os),pt(A[0]-ol,y,A[1]-os),col,m||0);}};
  const ring=(l,s,r0,r1,y,col,m,n=20)=>{const b=ch(s),p=(r,a)=>pt(l+Math.cos(a/n*6.283)*r,y,s+Math.sin(a/n*6.283)*r);for(let a=0;a<n;a++)b.quad(p(r0,a),p(r0,a+1),p(r1,a+1),p(r1,a),col,m||0);};
  const ROAD=[.27,.28,.31],PAVE=[.82,.76,.62],GRASS=[.25,.45,.18],SOIL=[.64,.53,.38],DUST=[.62,.58,.51];
  const WALL=[[.87,.83,.75],[.77,.62,.46],[.95,.93,.88],[.69,.66,.6],[.91,.86,.75],[.43,.52,.56]],TOP=[[.72,.33,.2],[.62,.28,.18],[.78,.75,.7],[.76,.38,.24],[.7,.42,.26],[.86,.84,.8]];
  const bush=(l,s,k)=>{if(inStad(l,s))return;if(q.detail<1&&rnd()<.5)return;const b=ch(s,'t'),x=cx(s)-off(l),col=[.14+rnd()*.08,.33+rnd()*.12,.14];for(let a=0;a<5;a++){const u=a/5*6.283,v=(a+1)/5*6.283,r=2.6*k;b.tri([x+Math.cos(u)*r,1,s+Math.sin(u)*r],[x+Math.cos(v)*r,1,s+Math.sin(v)*r],[x,4.6*k,s],col,8);}};
  // عمارة أو دار كبيرة: جدران، شرائط نوافذ، وسقف قرميد أو سطح (ang: دوران)
  const house=(l,s,hl,hs,h,k,ang=0)=>{const R_=Math.hypot(hl,hs);if(IC.some(c=>{const d=Math.abs(s-c);return d<10+R_||(d<130+R_&&Math.abs(l)<135+hl);}))return;
    const b=ch(s,'h'),x=cx(s)-off(l),col=WALL[k%6===5&&h<15?2:k%6],roof=TOP[(k*5+1)%6],red=roof[0]>roof[1]*1.4&&h<14,C=Math.cos(ang),S=Math.sin(ang);
    const at=(u,w_)=>[x+u*C-w_*S,s+u*S+w_*C],c=[at(-hl,-hs),at(hl,-hs),at(hl,hs),at(-hl,hs)],v=(p,y)=>[p[0],y,p[1]];
    if(MAX){const o=p=>[p[0]+h*.6,p[1]-h*.48],sc=[.36,.34,.33];for(let e=0;e<4;e++){const g0=c[e],g1=c[(e+1)%4];b.quad(v(g0,.075),v(g1,.075),v(o(g1),.075),v(o(g0),.075),sc,0);}}
    for(let e=0;e<4;e++){const a=c[e],d=c[(e+1)%4];b.quad(v(a,0),v(d,0),v(d,h),v(a,h),col,18);}
    if(red){const r0=v(at(-hl*.55,0),h+3),r1=v(at(hl*.55,0),h+3);b.quad(v(c[0],h),v(c[1],h),r1,r0,roof,0);b.quad(v(c[2],h),v(c[3],h),r0,r1,roof,0);b.tri(v(c[1],h),v(c[2],h),r1,roof,0);b.tri(v(c[3],h),v(c[0],h),r0,roof,0);}
    else{b.quad(v(c[0],h),v(c[1],h),v(c[2],h),v(c[3],h),roof,0);if(k%3===0){const p=at(hl*.3,-hs*.3);b.box(p[0],h,p[1],2,1.8,2,[.7,.68,.64],0,ang);}}};
  // حي سكني: شوارع منحنية، وكل قطعة لها نوع واتجاه مختلف (فيلات، عمارات طويلة، مخازن، أرض فارغة، خضرة)
  const district=(l0,l1,s0,s1,o={})=>{const sd=Math.sign(l0+l1),a=Math.min(Math.abs(l0),Math.abs(l1)),z=Math.max(Math.abs(l0),Math.abs(l1)),
      nc=Math.max(1,Math.round((z-a)/(o.w||115))),CW=(z-a)/nc,A=nc>1?11:0,bend=(i,s)=>i>0&&i<nc?A*Math.sin(s/150+i*2.1+sd):0;
    area(Math.min(l0,l1),Math.max(l0,l1),s0,s1,.02,o.ground||DUST);
    for(let i=0;i<=nc;i++)for(let s=s0;s<s1-1;s+=45){const e=Math.min(s1,s+45);line(sd*(a+i*CW+bend(i,s)),s,sd*(a+i*CW+bend(i,e)),e,7,.1,ROAD,10);}
    for(let i=0;i<nc;i++){let s=s0;while(s<s1-40){let D=85+rnd()*75;if(s1-s-D<60)D=s1-s;const mid=s+D/2,L0=a+i*CW+bend(i,mid)+7,L1=a+(i+1)*CW+bend(i+1,mid)-7,lc=(L0+L1)/2,hw=(L1-L0)/2,hd=D/2-7;
      if(s+D<s1-1)line(sd*(a+i*CW+bend(i,s+D)),s+D,sd*(a+(i+1)*CW+bend(i+1,s+D)),s+D+(rnd()-.5)*16,6,.11,ROAD,10);s+=D;
      if(Math.abs(mid-RS)<60+hd)continue;const r=rnd()+(q.detail<1?.08:0),ang=(rnd()-.5)*(rnd()<.25?1.5:.75),C=Math.cos(ang),S=Math.sin(ang);
      const inside=(u,v,hl,hs)=>{const x=u*C-v*S,y=u*S+v*C;return Math.abs(x)+Math.abs(hl*C)+Math.abs(hs*S)<hw+3&&Math.abs(y)+Math.abs(hl*S)+Math.abs(hs*C)<hd+3;},
        put=(u,v,hl,hs,h,k)=>house(sd*(lc+u*C-v*S),mid+u*S+v*C,hl,hs,h,k,ang);
      if(r<.68){for(let u=-hw;u<hw;u+=MAX?13+rnd()*3:16.5+rnd()*4)for(let v=-hd;v<hd;v+=MAX?12.5+rnd()*3:15.5+rnd()*5){const hl=MAX?5+rnd()*2.2:6+rnd()*3,hs=MAX?4.6+rnd()*2.2:5.5+rnd()*3;if(!inside(u,v,hl,hs)||rnd()<(o.gap||.1)*.4)continue;
          put(u,v,hl,hs,(o.h||7)*.8+rnd()*(o.v||8),(rnd()*60)|0);if(rnd()<(MAX?.6:.12))bush(sd*(lc+u*C-v*S+13),mid+u*S+v*C+11,.8);}}
      else if(r<.84){const k=rnd()<.7?(rnd()<.5?0:2):(rnd()*6)|0,h=(o.h||8)+7+rnd()*11;
        for(let v=-hd+9;v<hd;v+=30){let hl=Math.min(48,hw-4);while(hl>14&&!inside(0,v,hl,6.5))hl-=5;if(hl>14){put((rnd()-.5)*6,v,hl,6.5,h+rnd()*3,k);for(let n=0;n<3;n++)bush(sd*(lc+(rnd()-.5)*hw),mid+v*C+13,.7);}}}
      else if(r<.88){flat(ch(mid),sd*(lc-hw),sd*(lc+hw),mid-hd,mid+hd,.05,rnd()<.5?SOIL:[.55,.47,.34]);for(let n=0;n<7;n++)bush(sd*(lc+(rnd()-.5)*hw*1.8),mid+(rnd()-.5)*hd*1.8,.4+rnd()*.5);
        if(rnd()<.5&&inside(0,0,20,11))put(0,0,20,11,6,5);}
      else if(r<.95){flat(ch(mid),sd*(lc-hw),sd*(lc+hw),mid-hd,mid+hd,.05,GRASS,3);for(let n=0;n<18;n++)bush(sd*(lc+(rnd()-.5)*hw*1.8),mid+(rnd()-.5)*hd*1.8,.8+rnd()*.7);}
      else{for(let v=-hd+12;v<hd-8;v+=27)if(inside(0,v,hw*.7,10))put(0,v,hw*.7,10,7+rnd()*3,rnd()<.5?2:5);}}}};
  // ---- الجهة الجنوبية (جهة الجامع) ----
  line(252,100,252,1600,14,.14,ROAD,10);                 // شارع أحمد عزوز
  district(265,640,-0,480,{});district(265,640,480,1000,{h:7,v:6});district(265,640,1000,1600,{});
  if(q.detail>0)district(660,900,200,1500,{w:140,h:12,v:10,gap:.15});
  district(34,240,1150,1470,{h:9,v:9});district(66,240,1470,1600,{h:9,v:9});district(192,250,480,900,{h:7,v:5});
  // الملعب: أرضية مبلطة، مضمار أحمر بخطوط، عشب مخطط، مرمى، ومدرجات مسقوفة
  {const l=150,s=235,b=ch(s,'h'),W1=[.95,.95,.93];area(30,240,165,300,.02,GRASS,3);area(72,236,168,298,.05,[.6,.58,.55]);
   const el=(a0,b0,a1,b1,y,col,m)=>{for(let a=0;a<48;a++){const u=a/48*6.283,v=(a+1)/48*6.283,q_=(x,z,w_)=>pt(l+Math.cos(w_)*x,y,s+Math.sin(w_)*z);b.quad(q_(a0,b0,u),q_(a0,b0,v),q_(a1,b1,v),q_(a1,b1,u),col,m||0);}};
   el(0,0,48,60,.1,[.72,.27,.18]);for(const k of[0,3,6,9])el(36+k,48+k,36.5+k,48.5+k,.13,W1,9);el(0,0,35,47,.14,[.2,.5,.18]);
   for(let k=0;k<8;k++)flat(b,l-22,l+22,s-32+k*8,s-28+k*8,.17,k%2?[.26,.58,.2]:[.2,.48,.16],0);
   const ln=(a,c,d,e)=>flat(b,a,c,d,e,.2,W1,9);for(const x of[-22,21.5])ln(l+x,l+x+.5,s-32,s+32);for(const z of[-32,-.25,31.5])ln(l-22,l+22,s+z,s+z+.5);
   for(const d of[-1,1]){ln(l-11,l+11,s+d*21,s+d*21+.5);for(const x of[-11,10.5])ln(l+x,l+x+.5,Math.min(s+d*21,s+d*32),Math.max(s+d*21,s+d*32));
     box(b,l,0,s+d*33,3.6,2.4,.12,W1,0);box(b,l,2.4,s+d*33,3.8,.2,.2,W1,0);}
   el(7,7,7.5,7.5,.22,W1,9);
   for(const sd of[-1,1]){for(let k=0;k<4;k++)box(b,l+sd*(52+k*2.4),0,s,1.2,1.2+k*1.3,40-k,k%2?[.18,.36,.68]:[.8,.8,.8],0);
     box(b,l+sd*56,8.4,s,6,.5,40,sd>0?[.16,.3,.62]:[.94,.95,.96],10);for(let z=-36;z<=36;z+=12)box(b,l+sd*61,0,s+z,.3,8.4,.3,[.7,.72,.75],10);}
   for(const x of[72,236])for(let z=170;z<=296;z+=4)box(b,x,0,z,.08,1.8,.08,[.35,.37,.4],10);
   for(const x of[86,222])for(const z of[180,290]){box(b,x,0,z,.25,22,.25,[.75,.77,.8],10);box(b,x,22,z,1.4,1,.3,[1,.96,.85],6);}}
  area(30,240,360,470,.02,GRASS,3);area(52,230,370,460,.05,PAVE);for(let l=55;l<230;l+=44)for(const s of[390,440]){area(l-16,l+16,s-18,s+18,.1,GRASS,3);bush(l,s,1.2);}
  // حديقة جامع الجزائر شرق المسجد: ممرات دائرية ومائلة
  area(30,240,925,1145,.02,GRASS,3);
  for(const[l,s,r]of[[90,985,34],[175,1050,42],[85,1095,28]]){ring(l,s,r-3,r,.1,PAVE);ring(l,s,r*.45,r*.45+2.4,.1,PAVE);ring(l,s,0,5,.12,[.2,.45,.65],7);for(let a=0;a<8;a++){const u=a/8*6.283;line(l+Math.cos(u)*r*.45,s+Math.sin(u)*r*.45,l+Math.cos(u)*r,s+Math.sin(u)*r,2,.14,PAVE);}}
  line(34,930,235,1140,6,.18,PAVE);line(235,930,34,1140,6,.18,PAVE);
  for(let n=0;n<[50,80,120,160][q.detail];n++)bush(36+rnd()*195,930+rnd()*210,.7+rnd()*.5);
  // ---- الجهة الشمالية (البحر) ----
  line(-312,0,-312,L,12,.14,ROAD,10);                    // طريق العقيد مناني بمحاذاة البحر
  // الحديقة العربية: أرضية فاتحة وأشكال هندسية
  area(-296,-30,466,872,.02,PAVE);
  for(let l=-266,i=0;l<=-60;l+=68,i++)for(let s=476,j=0;s<=840;s+=72,j++){const b=ch(s);
    if(l>=-130&&(s===620||s===692))continue;
    if(l===-198&&(s===548||s===692)){ring(l,s,24,29,.1,GRASS,3,24);ring(l,s,15,19,.1,[.55,.42,.28]);ring(l,s,0,9,.12,[.18,.45,.68],7);ring(l,s,9,10.6,.5,[.9,.87,.8]);box(ch(s),l,0,s,.9,1.8,.9,[.9,.87,.8],0);box(ch(s),l,1.8,s,.22,3.2,.22,[.85,.95,1],6);for(let a=0;a<8;a++){const u=a/8*6.283;line(l+Math.cos(u)*9,s+Math.sin(u)*9,l+Math.cos(u)*32,s+Math.sin(u)*32,2.4,.16,[.93,.9,.82]);}continue;}
    const D=(r,y,col,m)=>b.quad(pt(l-r,y,s),pt(l,y,s-r),pt(l+r,y,s),pt(l,y,s+r),col,m||0),Sq=(r,y,col,m)=>flat(b,l-r,l+r,s-r,s+r,y,col,m||0);
    if((i+j)%2){Sq(23,.1,GRASS,3);D(23,.18,PAVE);D(14,.26,GRASS,3);D(5,.34,[.6,.34,.22]);}
    else{D(32,.1,[.6,.34,.22]);D(27,.18,GRASS,3);Sq(12,.26,PAVE);D(10,.34,[.2,.42,.18],3);}
    if(MAX)for(const d of[-31,31]){flat(b,l+d-.9,l+d+.9,s-30,s+30,.3,[.15,.34,.12],8);b.box(cx(s)-off(l),0,s+d,28,.9,.8,[.15,.34,.12],8);}
    for(const[a,c]of[[-27,-29],[27,-29],[-27,29],[27,29]]){bush(l+a,s+c,MAX?1.2:.9);if(MAX){bush(l+a*.55,s+c,.9);bush(l+a,s+c*.55,.9);}};}
  for(const l of[-232,-164,-96])line(l,470,l,870,5,.4,[.92,.88,.77]);
  for(let s=476;s<=872;s+=72)line(-296,s,-30,s,5,.4,[.92,.88,.77]);
  // المباني البيضاء بأفنيتها وسط الحديقة
  const court=(l,s,hl,hs,h)=>{const b=ch(s,'h'),x=cx(s)-off(l),w=[1,1,.97],r=[.96,.94,.88];
    for(const[dl,ds,a,c]of[[-hl+4,0,4,hs],[hl-4,0,4,hs],[0,-hs+4,hl-8,4],[0,hs-4,hl-8,4]]){b.box(x-dl,0,s+ds,a,h,c,w,18);b.box(x-dl,h,s+ds,a+.7,.8,c+.7,r,14);}
    flat(b,l-hl+8,l+hl-8,s-hs+8,s+hs-8,.3,[.3,.46,.22],3);};
  area(-140,-44,590,722,.14,[.84,.8,.68]);court(-66,628,17,22,19);court(-108,652,19,26,23);court(-70,694,18,20,16);court(-118,605,14,13,14);
  // نخيل الحدائق
  for(const l of[-232,-164,-96])for(let s=486;s<=866;s+=[36,24,18,9][D_]){if(l>-130&&s>585&&s<730)continue;palm(l+5,s,.6+rnd()*.15);}
  for(let s=548;s<=840;s+=72)for(let l=-270;l<-50;l+=[60,40,30,12][D_]){if(l>-140&&s>585&&s<730)continue;palm(l,s+5,.55+rnd()*.15);}
  for(let s=480;s<=850;s+=[30,22,16,8][D_]){palm(31,s,.7);if(s>690||s<545)palm(186,s,.65+rnd()*.2);}
  for(const l of[55,99,143,187,226])for(let s=368;s<=462;s+=23)palm(l,s,.55+rnd()*.15);
  for(let n=0;n<[20,40,60,260][D_];n++)palm(40+rnd()*185,932+rnd()*205,.6+rnd()*.25);
  // أشجار المحوّلات وحواف الطريق
  for(const c of IC)for(let n=0;n<[30,60,90,420][D_];n++){const sd=rnd()<.5?-1:1,l=sd*(30+rnd()*135),s=c+(rnd()-.5)*250;if(Math.abs(s-c)<12||(sd>0&&s>468))continue;bush(l,s,.9+rnd()*.8);}
  for(let s=6;s<L;s+=[30,20,15,6][D_]){if(Math.abs(s-RS)<50)continue;bush(27+rnd()*3,s,.5+rnd()*.3);bush(-27-rnd()*3,s+7,.5+rnd()*.3);}
  if(MAX)for(let n=0;n<1500;n++){const sd=rnd()<.5?-1:1,s=rnd()*L,l=sd>0?255+rnd()*640:-300-rnd()*8;if(Math.abs(s-RS)<60)continue;bush(l,s,1+rnd());}
  const CARS=[[.93,.93,.95],[.16,.18,.22],[.72,.1,.1],[.15,.3,.62],[.6,.62,.65],[.95,.95,.96]];
  const car=(x,y,s,ang)=>{const b=ch(s,'h'),c=CARS[(rnd()*6)|0];b.box(x,y+.35,s,.95,.65,2.15,c,10,ang);b.box(x,y+1,s,.86,.55,1.15,[.2,.26,.32],10,ang);
    if(MAX)for(const u of[-.95,.95])for(const v of[-1.35,1.35]){const C=Math.cos(ang),S=Math.sin(ang);b.box(x+u*C-v*S,y,s+u*S+v*C,.14,.6,.36,[.05,.05,.06],0,ang);}};
  // شجرة مستديرة (أشجار الشوارع)
  const tree=(l,s,k)=>{if(inStad(l,s))return;const b=ch(s,'t'),x=cx(s)-off(l),c=[.17+rnd()*.07,.36+rnd()*.1,.13],R=2.3*k;b.box(x,0,s,.22*k,2.6*k,.22*k,[.36,.27,.17],0);
    const P_=(a,y,r)=>[x+Math.cos(a*1.0472)*r,y,s+Math.sin(a*1.0472)*r];for(let a=0;a<6;a++){const y0=2.2*k,y1=3.6*k,y2=5.6*k;
      b.tri([x,y0,s],P_(a,y1,R),P_(a+1,y1,R),c,8);b.quad(P_(a,y1,R),P_(a,y2-.6*k,R*.72),P_(a+1,y2-.6*k,R*.72),P_(a+1,y1,R),c,8);b.tri(P_(a,y2-.6*k,R*.72),[x,y2,s],P_(a+1,y2-.6*k,R*.72),[c[0]*1.2,c[1]*1.2,c[2]],8);}};
  // كورنيش البحر: ممشى، درابزين، صخور متراكمة، نخيل
  for(let s=0;s<L;s+=10){if(Math.abs(s-RS)<42)continue;const b=ch(s),u=coast(s),v=coast(s+10);
    b.quad(pt(u+10,.04,s),pt(-320,.04,s),pt(-320,.04,s+10),pt(v+10,.04,s+10),[.82,.79,.72],0);
    b.box(cx(s)-off(u+10.4),0,s,.08,1.1,.08,[.85,.86,.88],10);b.quad(pt(u+10.4,1,s),pt(v+10.4,1,s+10),pt(v+10.4,1.14,s+10),pt(u+10.4,1.14,s),[.85,.86,.88],10);
    for(let n=0;n<[1,2,3,MAX?7:4][D_];n++){const g_=.4+rnd()*.3,k=.6+rnd()*.9;b.box(cx(s)-off(u+1+rnd()*8),-.4,s+rnd()*10,k,.6+rnd()*1.4,k*1.1,[g_,g_*.96,g_*.9],0,rnd()*3);}}
  for(let s=8;s<L;s+=[40,28,20,MAX?11:20][D_]){if(Math.abs(s-RS)<45)continue;palm(-321,s,.75+rnd()*.15);palm(-302,s+5,.7+rnd()*.15);}
  for(let s=14;s<L;s+=MAX?34:70){car(cx(s)-off(-315),.3,s,0);car(cx(s+17)-off(-309),.3,s+17,0);}
  // سيارات على الجسور المتقاطعة
  for(const c of IC)for(let l=-250;l<260;l+=MAX?34:70){const d=rnd()<.5?-1:1;car(cx(c)-l,deckY(l)+.02,c+d*3,1.5708);}
  // أشجار داخل حلقات المحوّلات
  for(const c of IC)for(const[sd,ds]of[[1,1],[-1,-1]])for(let n=0;n<(MAX?16:6);n++){const a=rnd()*6.283,r=rnd()*17;tree(sd*49+Math.cos(a)*r,c+ds*32+Math.sin(a)*r,.8+rnd()*.5);}
  // الشارع الموازي: رصيف، سيارات مركونة، أشجار، وعمارات بيضاء بشرفات وقرميد
  {const zone=[[1475,1600],[1600,2200]];for(const[z0,z1]of zone){area(29,31,z0,z1,.12,[.8,.78,.72]);area(31,42,z0,z1,.14,ROAD,10);area(42,48,z0,z1,.12,[.8,.78,.72]);
    for(let s=z0+4;s<z1;s+=MAX?7:14){if(rnd()<.75)car(cx(s)-off(33),.3,s,0);if(rnd()<.45)car(cx(s)-off(40),.3,s,0);}
    for(let s=z0+6;s<z1;s+=MAX?11:22){tree(29.8,s,.85);tree(45,s+5,.8);}
    for(let s=z0+16;s<z1-12;s+=33){const b=ch(s,'h'),l=59,x=cx(s)-off(l),h=14+((rnd()*3)|0)*3.2,col=rnd()<.6?[.95,.93,.88]:[.9,.82,.66],red=[.7,.3,.19];
      b.box(x,0,s,9,h,15,col,18);b.box(x,h,s,9.6,.5,15.6,[.82,.78,.7],0);
      const v=(u,y,w_)=>[x+u,y,s+w_];b.quad(v(-9,h+.5,-15),v(0,h+4.5,-11),v(0,h+4.5,11),v(-9,h+.5,15),red,0);b.quad(v(9,h+.5,15),v(0,h+4.5,11),v(0,h+4.5,-11),v(9,h+.5,-15),red,0);
      b.tri(v(-9,h+.5,-15),v(9,h+.5,-15),v(0,h+4.5,-11),red,0);b.tri(v(9,h+.5,15),v(-9,h+.5,15),v(0,h+4.5,11),red,0);
      for(let y=4;y<h-1;y+=3.2){b.box(x+9.5,y,s,.55,.18,13.5,[.88,.86,.8],0);if(MAX)b.box(x+10,y+.18,s,.05,.9,13.5,[.2,.22,.25],10);}
      b.box(x+10,3,s,1,.25,12,rnd()<.5?[.72,.16,.14]:[.14,.3,.5],0);}}}
  // لافتات زرقاء على جسر المشاة
  for(const l of[-12,12]){const b=ch(462),x=cx(462)-l;b.box(x,8.7,461,4.2,2.6,.12,[.08,.3,.68],9);for(const y of[9.4,10.3])b.box(x,y,460.8,3,.28,.04,[.95,.96,.98],9);}
  // الأفق: عمارات بسيطة بعيدة
  if(q.detail>0)for(let s=10;s<L;s+=MAX?22:34)for(let l=912;l<1198;l+=MAX?26:44){if(rnd()<.2||Math.abs(s-RS)<60)continue;const b=ch(s,'h');b.box(cx(s)-off(l+rnd()*14),0,s+rnd()*12,8+rnd()*8,9+rnd()*(rnd()<.08?34:14),7+rnd()*8,WALL[(rnd()*5)|0],18,rnd()-.5);}
  // مسبح خليل وحدائق الوادي
  area(-296,-30,166,300,.02,[.5,.55,.3],3);
  for(const[l,s,r]of[[-150,215,24],[-108,240,17]]){ring(l,s,r,r+8,.1,PAVE);ring(l,s,0,r,.16,[.16,.6,.8],7);}
  line(-34,175,-290,295,4,.22,PAVE);line(-290,175,-40,295,4,.22,PAVE);ring(-235,240,20,24,.24,PAVE);
  for(let n=0;n<60;n++)bush(-40-rnd()*250,170+rnd()*125,.6+rnd()*.5);
  for(let k=0;k<3;k++)house(-205-k*34,180,14,9,8,5);
  // باركينغ متوسط، وبجانبه حي
  area(-285,-34,885,1140,.02,[.4,.4,.43],10);area(-285,-34,1140,1150,.02,GRASS,3);
  for(let s=900,r=0;s<1125;s+=19,r++){line(-278,s,-40,s,.35,.1,[.9,.9,.86],9);for(let l=-274;l<-44;l+=6.5)if(rnd()<.32)box(ch(s,'h'),l,0,s+4,1.1,1.5,2.4,[[.93,.93,.95],[.2,.22,.26],[.72,.1,.1],[.15,.3,.62],[.6,.62,.65]][(rnd()*5)|0],10,0);
    if(r%4===3)for(let l=-265;l<-50;l+=30)bush(l,s+11,.55);}
  // مدينة الملاهي
  for(const[l,s,c]of[[-250,1180,[.9,.2,.2]],[-205,1205,[.95,.75,.1]],[-160,1172,[.15,.5,.85]],[-120,1200,[.2,.7,.4]]]){area(l-20,l+20,s-20,s+20,.06,PAVE);const b=ch(s,'h'),x=cx(s)-off(l);for(let a=0;a<10;a++){const u=a/10*6.283,v=(a+1)/10*6.283;b.tri([x+Math.cos(u)*12,5,s+Math.sin(u)*12],[x+Math.cos(v)*12,5,s+Math.sin(v)*12],[x,10,s],a%2?c:[.97,.97,.95],0);}for(const d of[-7,7])b.box(x+d,0,s,.4,5,.4,[.8,.8,.82],0);}
  // أراض ترابية ومخازن بيضاء في صفوف
  area(-296,-30,1230,1600,.02,SOIL);
  for(let s=1262,j=0;s<1590;s+=62,j++){line(-290,s+31,-40,s+31,7,.1,ROAD,10);for(let l=-255;l<-60;l+=92){if(rnd()<.15)continue;house(l,s,34,13,7+rnd()*3,j%3===0?5:2);}}
  // الحي البعيد شرقا وغربا (استمرار المدينة)
  district(-296,-34,0,70,{});district(34,240,0,70,{});
  district(34,250,2200,3200,{h:9,v:12,gap:.12});district(66,250,1600,2200,{h:9,v:12,gap:.12});district(-296,-34,1600,3200,{h:8,v:10,gap:.3,ground:SOIL});
  if(q.detail>0)district(265,640,1600,3200,{w:140,h:9,v:12});
  const mk=b=>{if(!b.n)return null;const m=b.mesh();flatNormals(m,b);return m;};
  const land=mk(mosque(cx));
  const base=chunks.map((c,k)=>({x:cx(k*160+80),z:k*160+80,m:mk(c.b),mt:mk(c.t),mh:mk(c.h)})),list=[],all=[],n1=L/40;
  for(let c=0;c<COP;c++){const M=T(0,0,c*L);for(const o of base)list.push({x:o.x,z:o.z+c*L,m:o.m,mt:o.mt,mh:o.mh,M});
   list.push({x:X0-110,z:640+c*L,m:land,M,land:1});for(const l of lamps)all.push({p:[l.p[0],l.p[1],l.p[2]+c*L],i:l.i+c*n1,g:0});}
  W={id:'mosque',period:L,detail:q.detail,max:MAX,info,P,Y,T:Tn,Nr,N,chunks:list,lamps:all,bumps:[],len:L*COP,lanes:[6.9,10.8,14.7,18.6],hi:20.3,lo:5.35,nocp:1,far:1700,baked:1,fog:MAX?.95:1.15,cull:MAX?1:.85,lod:MAX?0:320};
 }
 // ======== الجامع الأعظم ======== (المحور على بعد 112 م، المئذنة غربا ثم الصحن ثم قاعة الصلاة)
 function mosque(cx){
  const b=new Builder(),X=cx(640)-4,A=112;
  const pt=(lat,y,s)=>[X-lat,y>0&&y<1?y*2.2:y,s],box=(lat,y,s,hl,h,hs,col,m)=>b.box(X-lat,y,s,hl,h,hs,col,m||14);
  const flat=(l0,l1,s0,s1,y,col,m)=>b.quad(pt(l0,y,s0),pt(l1,y,s0),pt(l1,y,s1),pt(l0,y,s1),col,m===undefined?14:m);
  const STONE=[.93,.89,.78],LIGHT=[.97,.95,.88],ROOF=[.89,.85,.73],TRIM=[.79,.68,.48],DARK=[.33,.28,.22],GOLD=[.9,.7,.3],GLASS=[.16,.45,.52],SILVER=[.88,.72,.33],SILVER2=[.66,.52,.22];
  const slab=(l0,l1,s0,s1,y,h,col)=>box((l0+l1)/2,y,(s0+s1)/2,(l1-l0)/2,h,(s1-s0)/2,col);
  // عمود بتاج متسع (أعمدة الجامع المميزة)
  const column=(l,s,y,h,r)=>{box(l,y,s,r,h-4,r,LIGHT);const c=(d,yy)=>[[l-d,s-d],[l+d,s-d],[l+d,s+d],[l-d,s+d]].map(p=>pt(p[0],yy,p[1]));
    const lo=c(r,y+h-4),hi=c(r*3.6,y+h);for(let i=0;i<4;i++)b.quad(lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i],LIGHT,14);};
  flat(34,230,468,860,.03,[.74,.7,.6],0);
  const arc=(l0,s0,l1,s1,y0,y1)=>b.quad(pt(l0,y0,s0),pt(l1,y0,s1),pt(l1,y1,s1),pt(l0,y1,s0),STONE,20);
  {const s=762;for(const d of[-1,1]){arc(A+d*60.3,s-60,A+d*60.3,s+60,0,22);arc(A+d*44.3,s-44,A+d*44.3,s+44,33,44);arc(A-60,s+d*60.3,A+60,s+d*60.3,0,22);arc(A-44,s+d*44.3,A+44,s+d*44.3,33,44);}
   arc(49.6,480,49.6,548,0,11);arc(54.6,556,54.6,690,0,11);arc(176.4,556,176.4,690,0,11);arc(174.4,480,174.4,548,0,11);
   // البوابة الحجرية ذات الأقواس والسياج
   box(38,0,762,2,13,17,STONE);box(38,13,762,2.6,1.4,18,TRIM);box(38,14.4,762,2.2,3,7,STONE);box(38,17.4,762,2.6,.8,7.6,TRIM);
   for(const d of[-1,1]){arc(38+d*2.1,745,38+d*2.1,779,0,11);box(38,0,762+d*23,3,5,4,LIGHT);box(38,5,762+d*23,3.4,.6,4.4,ROOF);}
   for(let z=480;z<=920;z+=2.6)if(Math.abs(z-762)>28)box(31,0,z,.08,2.4,.08,[.3,.3,.32],10);}
  // تاج المئذنة: زجاج أزرق مخضر وشريط أبيض
  for(const d of[-12.1,12.1]){box(A+d,246,524,.15,5,8,[.93,.95,.96],9);box(A,246,524+d,8,5,.15,[.93,.95,.96],9);}
  // ١. المبنى الغربي تحت المئذنة
  slab(50,174,480,548,0,9,STONE);for(let l=56;l<=168;l+=14)column(l,477,0,15,1.1);for(let s=484;s<=544;s+=15)column(47,s,0,15,1.1);slab(44,177,474,551,15,2.2,ROOF);
  // ٢. المئذنة (٢٦٥ م) على محور الصحن
  {const l=A,s=524;slab(l-17,l+17,s-17,s+17,0,30,STONE);box(l,30,s,12.5,196,12.5,STONE);
   for(const[dl,ds,hl,hs]of[[12.55,0,.12,4.2],[-12.55,0,.12,4.2],[0,12.55,4.2,.12],[0,-12.55,4.2,.12]]){box(l+dl,38,s+ds,hl,180,hs,[.52,.42,.27]);
     for(let y=52;y<200;y+=36)box(l+dl*1.012,y,s+ds*1.012,hl,16,hs,DARK,16);
     const o=dl?[[dl,-6.4],[dl,6.4]]:[[-6.4,ds],[6.4,ds]];for(const[a,c]of o)box(l+a*1.006,32,s+c*1.006,dl?.1:.55,194,dl?.55:.1,TRIM);}
   box(l,226,s,14,2.4,14,TRIM);box(l,228.4,s,11.8,30,11.8,GLASS,15);for(const a of[-11.9,-4,4,11.9])for(const c of[-11.9,11.9]){box(l+a,228.4,s+c,.3,30,.3,TRIM,15);if(Math.abs(a)<10)box(l+c,228.4,s+a,.3,30,.3,TRIM,15);}
   box(l,258.4,s,12.8,2,12.8,TRIM);box(l,260.4,s,7,3,7,STONE);box(l,263.4,s,.35,9,.35,GOLD,15);}
  // ٣. الصحن: سقف مسطح عريض حول ساحة بيضاء بأربعة مربعات وأشجار
  {const l0=48,l1=176,s0=556,s1=690,w=24,H=14;
   flat(l0+w,l1-w,s0+w,s1-w,.1,[.9,.89,.85],0);
   for(const[dl,ds]of[[-20,-21],[20,-21],[-20,21],[20,21],[0,0]]){const l=A+dl,s=623+ds,r=dl||ds?8:6;flat(l-r,l+r,s-r,s+r,.16,[.6,.58,.52],0);flat(l-r+1.6,l+r-1.6,s-r+1.6,s+r-1.6,.22,[.84,.82,.76],0);}
   for(let s=s0+w+8;s<s1-w-4;s+=10)for(const l of[l0+w+7,l1-w-7]){box(l,0,s,.25,2,.25,TRIM);box(l,2,s,1.5,2.2,1.5,[.2,.4,.2],8);}
   for(const[a,c,d,e]of[[l0,l0+w,s0,s1],[l1-w,l1,s0,s1],[l0+w,l1-w,s0,s0+w],[l0+w,l1-w,s1-w,s1]])slab(a,c,d,e,H,2,ROOF);
   for(let l=l0+w;l<=l1-w;l+=10)for(const s of[s0+w-.6,s1-w+.6])box(l,0,s,.7,H,.7,LIGHT);for(let s=s0+w+10;s<s1-w;s+=10)for(const l of[l0+w-.6,l1-w+.6])box(l,0,s,.7,H,.7,LIGHT);
   // زخرفة معيّنات على السقف
   for(let s=s0+6;s<s1;s+=12)for(const l of[l0+12,l1-12])b.quad(pt(l-3,H+2.1,s),pt(l,H+2.1,s-3),pt(l+3,H+2.1,s),pt(l,H+2.1,s+3),TRIM,14);
   for(let s=s0+4;s<=s1-4;s+=14)column(l0+1,s,0,H+1,.9);
   slab(l0+7,l0+w,s0,s1,0,H,STONE);slab(l1-w,l1,s0,s1,0,H,STONE);}
  // ٤. قاعة الصلاة: قاعدة بأروقة، ثم مكعب واحد، ثم القبة
  {const s=762,S=68;slab(A-60,A+60,s-60,s+60,0,22,STONE);slab(A-70,A+70,s-S,s+S,22,2.4,ROOF);
   for(let o=-S+6;o<=S-6;o+=15.5){column(A-66,s+o,0,23,1.1);column(A+66,s+o,0,23,1.1);column(A+o,s+S-3,0,23,1.1);}
   for(let o=-48;o<=48;o+=8){box(A-60.1,6,s+o,.14,12,1.1,DARK,16);box(A+60.1,6,s+o,.14,12,1.1,DARK,16);box(A+o,6,s+60.1,1.1,12,.14,DARK,16);}
   slab(A-44,A+44,s-44,s+44,24.4,22,LIGHT);slab(A-45.5,A+45.5,s-45.5,s+45.5,46.4,1.6,TRIM);
   for(let o=-36;o<=36;o+=12){box(A-44.1,36,s+o,.12,5,.9,DARK,16);box(A+44.1,36,s+o,.12,5,.9,DARK,16);}
   const ring=(r,y,a,n)=>pt(A+Math.cos(a/n*6.283)*r,y,s+Math.sin(a/n*6.283)*r),N=24,M=8,R=28,H=29,Y0=54;
   for(let a=0;a<N;a++){b.quad(ring(31,48,a,N),ring(31,48,a+1,N),ring(31,50,a+1,N),ring(31,50,a,N),TRIM,14);b.quad(ring(28,50,a,N),ring(28,50,a+1,N),ring(28,Y0,a+1,N),ring(28,Y0,a,N),a%2?STONE:DARK,a%2?14:16);}
   const P_=(i,j)=>{const t=j/M*1.5708*.98;return ring(R*Math.cos(t),Y0+H*Math.sin(t),i,N);};
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){const t=(j+.5)/M*1.539,m=ring(R*Math.cos(t)*1.01,Y0+H*Math.sin(t),i+.5,N),a=P_(i,j),d=P_(i+1,j),e=P_(i+1,j+1),f=P_(i,j+1),c=(i+j)%2?SILVER:SILVER2;
     b.tri(a,d,m,c,15);b.tri(d,e,m,SILVER,15);b.tri(e,f,m,c,15);b.tri(f,a,m,SILVER2,15);}
   box(A,Y0+H-1,s,1.6,3,1.6,GOLD,15);box(A,Y0+H+2,s,.3,8,.3,GOLD,15);}
  // ٥. الحديقة الشرقية ومهبط المروحيات
  flat(40,190,838,905,.05,[.24,.42,.18],3);
  {const path=(a0,s0,a1,s1)=>{const dx=a1-a0,dz=s1-s0,n=Math.hypot(dx,dz),ox=-dz/n*1.3,oz=dx/n*1.3;b.quad(pt(a0+ox,.12,s0+oz),pt(a1+ox,.12,s1+oz),pt(a1-ox,.12,s1-oz),pt(a0-ox,.12,s0-oz),LIGHT,14);};
   for(let l=40;l<190;l+=50){path(l,838,l+50,905);path(l,905,l+50,838);}path(40,872,190,872);}
  for(let a=0;a<20;a++){const u=a/20*6.283,v=(a+1)/20*6.283,c=(r,t)=>pt(210+Math.cos(t)*r,.14,872+Math.sin(t)*r);b.tri(c(0,0),c(17,u),c(17,v),[.5,.51,.54],0);b.quad(c(12,u),c(12,v),c(13.5,v),c(13.5,u),[.96,.96,.92],14);}
  for(let s=480;s<905;s+=14)box(29,0,s,.3,1.2,6,TRIM);
  return b;}
 const it=initTraffic;initTraffic=function(n,f){it(n,f);if(W.id==='mosque'){P.lat=W.lanes[0];const r=roadAt(P.s,P.lat);P.st.x=r.x;P.st.z=r.z;}};
 const bw=buildWorld;buildWorld=function(id,q){if(id!=='mosque')return bw(id,q);if(W&&W.id===id&&W.detail===q.detail&&W.max===(q.name==='Ultra'))return;
  if(W){const seen=new Set();W.chunks.forEach(c=>{for(const m of[c.m,c.mt,c.mh])if(m&&!seen.has(m)){seen.add(m);freeMesh(m);}});}build(q);};
}
