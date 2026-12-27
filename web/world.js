'use strict';
// ===== بناء العالم من خرائط Map2Model (بيانات OpenStreetMap) =====
const TRACKS=[
 {id:'arc',name:'طريق القوس',en:'Nouvelle Ville Ring',diff:2,city:1,desc:'طريق مزدوج طويل في ضواحي المدينة الجديدة'},
 {id:'cne',name:'قسنطينة والجسر',en:'Constantine Bridge',diff:3,city:1,bridge:1,desc:'وسط المدينة، الوادي والجسر المعلق'},
 {id:'smara',name:'طريق عين سمارة',en:'Ain Smara Highway',diff:1,desc:'طريق سريع مفتوح، مناسب للسرعة القصوى'},
 {id:'jbel',name:'منعرجات الجبل',en:'Mountain Pass',diff:4,desc:'منعرجات حادة وغابة'}];
const un64=(s,Ty)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Ty(u.buffer);};
const HW=10;
let W=null;
function catmull(a,b,c,d,t){return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);}
function makePath(id){
 const d=TRACKDATA[id],raw=d.path,P=[raw[0],...raw,raw[raw.length-1]],dense=[];
 for(let i=1;i<P.length-2;i++)for(let t=0;t<1;t+=.05)dense.push([catmull(P[i-1][0],P[i][0],P[i+1][0],P[i+2][0],t),catmull(P[i-1][1],P[i][1],P[i+1][1],P[i+2][1],t)]);
 const out=[dense[0]];let acc=0;
 for(let i=1;i<dense.length;i++){let a=dense[i-1],b=dense[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  while(acc+l>=4){const k=(4-acc)/l;a=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];out.push(a);l=Math.hypot(b[0]-a[0],b[1]-a[1]);acc=0;}acc+=l;}
 return out;}
function buildWorld(id,q){
 if(W&&W.id===id&&W.detail===q.detail)return;
 if(W)W.chunks.forEach(c=>{freeMesh(c.m);freeMesh(c.mt);freeMesh(c.mh);});
 const info=TRACKS.find(t=>t.id===id),d=TRACKDATA[id],nx=d.nx,nz=d.nz,cell=d.cell,hq=un64(d.h,Int16Array),kind=un64(d.k,Uint8Array);
 const G=Float32Array.from(hq,v=>v/10);
 const sample=(x,z)=>{const fx=Math.max(0,Math.min(nx-1.001,x/cell)),fz=Math.max(0,Math.min(nz-1.001,z/cell)),i=fx|0,j=fz|0,u=fx-i,v=fz-j;
  return (G[j*nx+i]*(1-u)+G[j*nx+i+1]*u)*(1-v)+(G[(j+1)*nx+i]*(1-u)+G[(j+1)*nx+i+1]*u)*v;};
 const P=makePath(id),N=P.length;
 let Y=P.map(p=>sample(p[0],p[1]));
 for(let k=0;k<3;k++)Y=Y.map((_,i)=>{let s=0,c=0;for(let j=-18;j<=18;j++){s+=Y[Math.max(0,Math.min(N-1,i+j))];c++;}return s/c;});
 const Tn=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];});
 const Nr=Tn.map(t=>[-t[1],t[0]]);
 // شبكة للبحث عن أقرب نقطة من الطريق
 const hash=new Map(),key=(x,z)=>((x/40)|0)*10000+((z/40)|0);
 P.forEach((p,i)=>{const k=key(p[0]+400,p[1]+400);(hash.get(k)||hash.set(k,[]).get(k)).push(i);});
 const near=(x,z)=>{let bd=1e9,bi=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=hash.get(key(x+400+a*40,z+400+b*40));if(l)for(const i of l){const e=(P[i][0]-x)**2+(P[i][1]-z)**2;if(e<bd){bd=e;bi=i;}}}return[Math.sqrt(bd),bi];};
 // تسوية الأرض حول الطريق
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const [dd,k]=near(i*cell,j*cell),h=G[j*nx+i],t=Y[k]-1.2;
  // في المدينة نمهّد أرضية على يسار الطريق حتى تقف عليها العمارات (ماعدا عند الجسر)
  const town=info.city&&(i*cell-P[k][0])*Nr[k][0]+(j*cell-P[k][1])*Nr[k][1]<0&&!(info.bridge&&k>N*.42&&k<N*.46+75);
  const R=cell*1.3+HW+(town?38:info.park&&k>N*.3&&k<N*.72?60:0);
  if(dd<R+40&&(h>t||h>t-9)){const w=Math.max(0,Math.min(1,(dd-R)/40));G[j*nx+i]=t*(1-w)+h*w;}}
 const chunks=new Map();
 const ch=(x,z,L='b')=>{const k=((x/160)|0)+','+((z/160)|0);let c=chunks.get(k);if(!c){c={b:new Builder(),t:new Builder(),h:new Builder(),x:(((x/160)|0)+.5)*160,z:(((z/160)|0)+.5)*160};chunks.set(k,c);}return c[L];};
 // التضاريس
 const earth=[[.40,.50,.21],[.47,.54,.25],[.56,.52,.30],[.35,.47,.20]];
 let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const k=kind[j*nx+i],x=i*cell,z=j*cell,
   col=k===1?[.27,.43,.2]:k===2?[.15,.32,.45]:(info.earth||earth)[(Math.floor(Math.sin(i*.31)+Math.sin(j*.23+2)+Math.sin((i+j)*.11)+4))%4];
  const p=(a,b)=>[a*cell,G[b*nx+a]-(k===2?.5:0),b*cell];ch(x,z).quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),col,k===2?7:3);}
 // كرة أوراق غير منتظمة
 const IT=1.618,IV=[[-1,IT,0],[1,IT,0],[-1,-IT,0],[1,-IT,0],[0,-1,IT],[0,1,IT],[0,-1,-IT],[0,1,-IT],[IT,0,-1],[IT,0,1],[-IT,0,-1],[-IT,0,1]].map(v=>vnorm(v)),
  IF=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 const blob=(b,x,y,z,r,col,fy)=>{const V=IV.map(v=>{const k=r*(.78+rnd()*.44);return[x+v[0]*k,y+v[1]*k*(fy||1),z+v[2]*k];});
  for(const f of IF){const sh=.86+rnd()*.28;b.tri(V[f[0]],V[f[1]],V[f[2]],col.map(c=>c*sh),8);}};
 // الأشجار: صنوبر في الجبل، وأشجار مستديرة في المدينة
 const tree=(x,y,z,s)=>{const b=ch(x,z,'t'),pine=rnd()<(id==='jbel'?.75:.3);b.box(x,y,z,.2*s,(pine?1.6:2.4)*s,.2*s,[.36,.26,.17],0);
  const g=[.18+rnd()*.12,.37+rnd()*.15,.14];
  if(pine){const seg=q.detail>1?9:6;for(let lv=0;lv<(q.detail>0?4:2);lv++){const r=(2.1-lv*.42)*s,h0=y+(1.1+lv*.95)*s;for(let a=0;a<seg;a++){const u=a/seg*6.283,v=(a+1)/seg*6.283;
     b.tri([x+Math.cos(u)*r,h0,z+Math.sin(u)*r],[x+Math.cos(v)*r,h0,z+Math.sin(v)*r],[x,h0+1.9*s,z],g,8);}}}
  else{blob(b,x,y+3.1*s,z,1.7*s,g);if(q.detail>0){blob(b,x+.9*s,y+2.6*s,z+.4*s,1.15*s,g);blob(b,x-.8*s,y+2.8*s,z-.6*s,1.2*s,g);}}};
 // خصلات الحشيش
 const tuft=(x,y,z,s)=>{const b=ch(x,z),g=rnd()<.25?[.66,.62,.3]:[.3+rnd()*.16,.52+rnd()*.14,.17];
  for(let k=0;k<4;k++){const a=rnd()*6.283,cx=x+Math.cos(a)*.28*s,cz=z+Math.sin(a)*.28*s,dx=Math.cos(a+1.57)*.09*s,dz=Math.sin(a+1.57)*.09*s;
   b.tri([cx-dx,y,cz-dz],[cx+dx,y,cz+dz],[cx+Math.cos(a)*.22*s,y+(.35+rnd()*.45)*s,cz+Math.sin(a)*.22*s],g,8);}};
 const nTree=[1,2.5,5,9][q.detail]*(info.bare?20:110);
 for(let n=0;n<nTree*3;n++){const i=(rnd()*(nx-1))|0,j=(rnd()*(nz-1))|0,x=(i+rnd())*cell,z=(j+rnd())*cell;
  if(kind[j*nx+i]!==1&&(n%7||kind[j*nx+i]===2))continue;const [dd,nk]=near(x,z);if(dd<16||(info.park&&dd<70&&nk>N*.28&&nk<N*.74))continue;tree(x,sample(x,z)-.3,z,.8+rnd()*.9);}
 // أشجار على حافة الطريق
 for(let i=8;i<N;i+=[30,22,16,12][q.detail]){const s=rnd()<.5||(info.park&&i>N*.28&&i<N*.74)?-1:1,o=HW+4+rnd()*14,x=P[i][0]+Nr[i][0]*o*s,z=P[i][1]+Nr[i][1]*o*s;
  if(near(x,z)[0]<HW+3||(s>0&&Math.abs(i-N*.24)<9))continue;const y=sample(x,z);if(y<Y[i]-6)continue;
  if(rnd()<.25&&q.detail>0){const b=ch(x,z);b.box(x,y-.4,z,.8+rnd()*1.6,.8+rnd()*1.4,.8+rnd(),[.55,.5,.43],0,rnd()*3);}else tree(x,y-.3,z,.7+rnd()*.6);}
 // الحشيش والشجيرات على حافتي الطريق
 for(let i=2;i<N-2;i++){const n=[0,2,5,8][q.detail];for(let k=0;k<n;k++){if(info.park&&k%2&&i>N*.28&&i<N*.74)continue;const sd=k%2?1:-1,o=HW+1.5+rnd()*rnd()*14,x=P[i][0]+Nr[i][0]*o*sd+Tn[i][0]*rnd()*4,z=P[i][1]+Nr[i][1]*o*sd+Tn[i][1]*rnd()*4;
  if(Y[i]-sample(P[i][0],P[i][1])>3||near(x,z)[0]<HW+1.35)continue;const gy=sample(x,z),y=o<HW+5?Math.max(gy,Y[i]-(o-HW-1.3)/3.7*1.24):gy;if(y<Y[i]-5)continue;
   if(k===0&&rnd()<.3&&o>HW+3.5)blob(ch(x,z),x,y+.45,z,.55+rnd()*.6,[.22+rnd()*.1,.4+rnd()*.1,.16],.75);else tuft(x,y-.04,z,.8+rnd()*.8);}}
 // البنايات: من الخريطة بألوان العمارات، ثم عمارات إضافية على أطراف المدينة
 const walls=[[.93,.85,.71],[.89,.76,.6],[.95,.93,.86],[.85,.63,.49],[.91,.8,.59],[.8,.83,.83],[.86,.55,.4]],roofs=[[.66,.34,.25],[.6,.55,.5],[.72,.4,.3]];
 const house=(cx,cz,hw,hd,ang,h)=>{const c=Math.cos(ang),s=Math.sin(ang);let y=1e9,lo=-1e9;
  for(const[u,v]of[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd],[0,0]]){const x=cx+u*c-v*s,z=cz+u*s+v*c;if(near(x,z)[0]<HW+4)return;const e=sample(x,z);y=Math.min(y,e);lo=Math.max(lo,e);}
  const b=ch(cx,cz,'h'),col=walls[(rnd()*walls.length)|0],roof=roofs[(rnd()*3)|0];
  if(lo-y>9)return;                    // منحدر حاد جدًا: لا نبني هنا
  if(lo-y>4){b.box(cx,y-.5,cz,hw+.25,lo-y-2.5,hd+.25,[.6,.53,.43],0,ang);y=lo-2.5;}  // أساس حجري على المنحدرات
  const H=h+(lo-y),Y0=y-.5,top=Y0+H;
  const pt=(u,v,yy)=>[cx+u*c-v*s,yy,cz+u*s+v*c];
  b.box(cx,Y0,cz,hw,H,hd,col,2,ang,roof);
  const close=near(cx,cz)[0]<90;
  if(q.detail>0&&close){ // طابق أرضي بمحلات ومظلات ملونة
   b.box(cx,Y0,cz,hw+.08,Math.min(3.1,H*.5),hd+.08,col.map(v=>v*.62),2,ang);
   const aw=[[.75,.16,.12],[.1,.38,.62],[.12,.45,.3],[.9,.6,.1]][(rnd()*4)|0];
   for(const sd of[-1,1])b.quad(pt(-hw*.8,sd*(hd+.1),lo+3.1),pt(hw*.8,sd*(hd+.1),lo+3.1),pt(hw*.8,sd*(hd+.9),lo+2.6),pt(-hw*.8,sd*(hd+.9),lo+2.6),aw,0);}
  if(q.detail>1&&close){ // شرفات بدرابزين على واجهتي العمارة
   for(let k=Math.ceil((lo+3)/3.1);k*3.1+1.7<top;k++)for(const sd of[-1,1]){const y0=k*3.1+.72;
    for(let u=-hw+1.7;u<hw-1.2;u+=5.8){const v0=sd*hd,v1=sd*(hd+.75),m=pt(u,sd*(hd+.38),y0);b.box(m[0],y0-.14,m[2],1.15,.14,.38,[.82,.8,.76],0,ang);
     b.quad(pt(u-1.15,v1,y0+.75),pt(u+1.15,v1,y0+.75),pt(u+1.15,v1,y0+.9),pt(u-1.15,v1,y0+.9),[.18,.19,.22],10);
     for(let j=-1.1;j<=1.11;j+=.44)b.quad(pt(u+j-.025,v1,y0),pt(u+j+.025,v1,y0),pt(u+j+.025,v1,y0+.8),pt(u+j-.025,v1,y0+.8),[.18,.19,.22],10);}}}
  if(H<11.5){ // سقف قرميدي مائل
   const e=.35,rh=1.5+hd*.18,A=pt(-hw-e,-hd-e,top),B=pt(hw+e,-hd-e,top),C=pt(hw+e,hd+e,top),D=pt(-hw-e,hd+e,top),R1=pt(-hw*.75,0,top+rh),R2=pt(hw*.75,0,top+rh),tile=[[.7,.3,.2],[.62,.27,.19],[.76,.4,.24]][(rnd()*3)|0];
   b.quad(A,B,R2,R1,tile,11);b.quad(C,D,R1,R2,tile,11);b.tri(B,C,R2,tile,11);b.tri(D,A,R1,tile,11);}
  else{b.box(cx,top,cz,hw+.3,.45,hd+.3,roof,0,ang);
   if(q.detail>1){b.box(cx+(rnd()-.5)*hw,top+.4,cz+(rnd()-.5)*hd,1.1,1.5,1.1,col,0,ang);
    if(rnd()<.6)b.box(cx+(rnd()-.5)*hw,top+.4,cz+(rnd()-.5)*hd,.08,2.6,.08,[.3,.3,.32],0,ang);
    b.box(cx+(rnd()-.5)*hw,top+.4,cz+(rnd()-.5)*hd,.6,.7,.6,[.9,.9,.92],10,ang);}}};
 for(const e of d.b)house(e[0],e[1],e[2],e[3],e[4],Math.min(e[5],15));
 if(info.city)for(let i=14;i<N-10;i+=7){if((i/90|0)%3===2)continue;for(const o of[HW+19,HW+40]){if(o>HW+25&&(q.detail<1||rnd()<.35))continue;
   const x=P[i][0]-Nr[i][0]*o,z=P[i][1]-Nr[i][1]*o;if(near(x,z)[0]<o-6||sample(x,z)<Y[i]-7||kind[Math.min(nz-1,(z/cell)|0)*nx+Math.min(nx-1,(x/cell)|0)]===2)continue;
   house(x,z,7+rnd()*3,4+rnd()*2,Math.atan2(Tn[i][1],Tn[i][0]),6.5+(rnd()*3|0)*3);}}
 // الطريق
 const at=(i,o,y)=>[P[i][0]+Nr[i][0]*o,Y[i]+y,P[i][1]+Nr[i][1]*o];
 const lamps=[];
 for(let i=0;i<N-1;i++){const b=ch(P[i][0],P[i][1]),j=i+1,band=(u,v,y,col,m)=>b.quad(at(i,u,y),at(i,v,y),at(j,v,y),at(j,u,y),col,m);
  band(-HW,HW,0,[.22,.23,.26],1);
  for(const s of[-1,1]){band(s*9.2,s*9.42,.02,[.9,.9,.86],9);band(s*.72,s*.94,.02,[.95,.74,.16],9);if(i%3===0)band(s*4.75,s*4.95,.02,[.9,.9,.88],9);
   band(s*HW,s*(HW+1.3),-.01,i%4<2?[.62,.57,.5]:[.58,.53,.46],3);
   if(Y[i]-sample(...P[i])<=3)b.quad(at(i,s*(HW+1.3),-.015),at(i,s*(HW+5),-1.25),at(j,s*(HW+5),-1.25),at(j,s*(HW+1.3),-.015),i%6<3?[.38,.52,.2]:[.42,.53,.22],3);
   // الحاجز الحديدي الجانبي والأوسط
   const atStop=s>0&&i>(N-1)*.24-4&&i<(N-1)*.24+4;if(atStop)b.quad(at(i,HW,-.005),at(i,HW+8,-.005),at(j,HW+8,-.005),at(j,HW,-.005),[.55,.54,.52],0);
   for(const o of atStop||info.park&&s>0&&i>N*.3&&i<N*.72?[s*.3]:[s*9.85,s*.3]){b.quad(at(i,o,.45),at(j,o,.45),at(j,o,.72),at(i,o,.72),[.66,.69,.73],10);b.quad(at(i,o,.82),at(j,o,.82),at(j,o,1.05),at(i,o,1.05),[.8,.83,.86],10);
    const p=at(i,o,0);b.box(p[0],p[1],p[2],.07,1,.07,[.38,.4,.44],10);
    if(i%4===0&&q.detail>0){const r=at(i,o-s*.09,.86);b.box(r[0],r[1],r[2],.04,.12,.09,s>0?[1,.55,.1]:[.9,.92,1],6);}}
   // جدار الجسر وأعمدته
   const g=sample(...P[i]);
   if(Y[i]-g>3){b.quad(at(i,s*(HW+1.3),-1.6),at(j,s*(HW+1.3),-1.6),at(j,s*(HW+1.3),.2),at(i,s*(HW+1.3),.2),[.72,.68,.6],0);
    if(i%9===0){const p=at(i,s*7,0);b.box(p[0],g-2,p[2],1.3,Y[i]-g+.4,1.3,[.66,.6,.52],0,Math.atan2(Tn[i][1],Tn[i][0]));}}}
  if(Y[i]-sample(...P[i])>3)b.quad(at(i,-HW-1.3,-1.6),at(j,-HW-1.3,-1.6),at(j,HW+1.3,-1.6),at(i,HW+1.3,-1.6),[.5,.47,.42],0);
  if(info.park&&i>N*.3&&i<N*.72){band(HW,62,-.03,i%2?[.36,.35,.37]:[.33,.32,.34],10);if(i%3===0)band(61,62,.02,[.9,.9,.86],9);}
  // أعمدة الإنارة
  if(i%9===4){const s=(i/9|0)%2?1:-1,p=at(i,s*(HW+.8),0),h=at(i,s*(HW-1.4),7.4);b.box(p[0],p[1],p[2],.13,7.6,.13,[.35,.37,.4],10);
   b.box((p[0]+h[0])/2,p[1]+7.45,(p[2]+h[2])/2,1.15,.14,.09,[.35,.37,.4],10,Math.atan2(Nr[i][1],Nr[i][0]));b.box(h[0],h[1]-.1,h[2],.38,.16,.26,[1,.88,.6],6);lamps.push({p:h,i,g:Y[i]});}}
 // الجسر المعلق (سيدي مسيد بأسلوب مبسط)
 if(info.bridge){const a=(N*.46)|0,z=Math.min(N-2,a+60),b=ch(...P[a]),b2=ch(...P[z]),stone=[.8,.7,.52];
  for(const[k,bb]of[[a,b],[z,b2]]){const ang=Math.atan2(Tn[k][1],Tn[k][0]);for(const s of[-1,1]){const p=at(k,s*(HW+2),0);bb.box(p[0],sample(p[0],p[2])-3,p[2],1.6,Y[k]+24-sample(p[0],p[2])+3,1.6,stone,0,ang);}
   bb.box(P[k][0],Y[k]+20,P[k][1],1.3,3,HW+3.6,stone,0,ang);}
  for(const s of[-1,1]){const cable=i=>{const t=(i-a)/(z-a);return Y[i]+23-19*4*t*(1-t);};
   for(let i=a;i<z;i++){const bb=ch(...P[i]),o=s*(HW+2);bb.quad(at(i,o,cable(i)-Y[i]),at(i+1,o,cable(i+1)-Y[i+1]),at(i+1,o,cable(i+1)-Y[i+1]+.35),at(i,o,cable(i)-Y[i]+.35),[.3,.32,.36],10);
    if(i%2===0){const p=at(i,o,0);bb.box(p[0],Y[i],p[2],.06,cable(i)-Y[i],.06,[.4,.42,.46],10);}}}}
 // مطبات، لافتات، قوس البداية والنهاية
 const bumps=id==='smara'||id==='jbel'?[(N*.35)|0,(N*.7)|0]:[];
 for(const k of bumps){const b=ch(...P[k]);for(let s=0;s<10;s++)b.quad(at(k,s+.1,.07),at(k,s+.6,.07),at(k+1,s+.6,.07),at(k+1,s+.1,.07),[.95,.75,.15],9);}
 for(const[k,col]of[[11,[.2,.75,.35]],[N-6,[.95,.6,.1]]]){const b=ch(...P[k]),ang=Math.atan2(Tn[k][1],Tn[k][0]);for(const s of[-1,1]){const p=at(k,s*(HW+.6),0);b.box(p[0],p[1],p[2],.3,6.6,.3,[.3,.32,.36],10,ang);}
  b.box(P[k][0],Y[k]+5.6,P[k][1],.25,1.3,HW+.9,col,6,ang);for(let s=-9;s<9;s+=2)b.box(P[k][0]+Nr[k][0]*s,Y[k]+5.6,P[k][1]+Nr[k][1]*s,.3,.65,.5,[.05,.05,.05],0,ang);}
 for(let i=60;i<N-20;i+=110){const b=ch(...P[i]),p=at(i,HW+1.5,0),ang=Math.atan2(Tn[i][1],Tn[i][0]);b.box(p[0],p[1],p[2],.1,3,.1,[.4,.4,.42],10);b.box(p[0],p[1]+3,p[2],.1,1.5,1.8,[.08,.3,.6],10,ang);b.box(p[0],p[1]+3.6,p[2],.13,.2,1.4,[.95,.95,.95],0,ang);}
 const list=[...chunks.values()].map(c=>{const mk=b=>{if(!b.n)return null;const m=b.mesh();flatNormals(m,b);return m;};return{x:c.x,z:c.z,m:mk(c.b),mt:mk(c.t),mh:mk(c.h)};});
 W={id,detail:q.detail,info,P,Y,T:Tn,Nr,N,chunks:list,lamps,bumps,len:(N-1)*4};
}
// نورمال ثابتة لكل وجه (حتى لا تتشوّه نوافذ الحيطان)
function flatNormals(mesh,b){const f=b.f,out=new Int8Array(b.n*4);
 for(let t=0;t<b.n;t+=3){const p=k=>[f[(t+k)*7],f[(t+k)*7+1],f[(t+k)*7+2]],n=vnorm(vcross(vsub(p(1),p(0)),vsub(p(2),p(0))));
  for(let k=0;k<3;k++)for(let j=0;j<3;j++)out[(t+k)*4+j]=n[j]*127;}
 gl.bindVertexArray(mesh.vao);mesh.nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh.nb);gl.bufferData(gl.ARRAY_BUFFER,out,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,3,gl.BYTE,true,4,0);gl.bindVertexArray(null);}
// موضع على المسار: s بالمتر، lat يمين/يسار
function roadAt(s,lat){const f=Math.max(0,Math.min(W.N-1.001,s/4)),i=f|0,t=f-i,L=(a,b)=>a+(b-a)*t;
 const tx=L(W.T[i][0],W.T[i+1][0]),tz=L(W.T[i][1],W.T[i+1][1]);
 return{x:L(W.P[i][0],W.P[i+1][0])+L(W.Nr[i][0],W.Nr[i+1][0])*lat,z:L(W.P[i][1],W.P[i+1][1])+L(W.Nr[i][1],W.Nr[i+1][1])*lat,y:L(W.Y[i],W.Y[i+1]),yaw:Math.atan2(tx,tz),i,slope:(W.Y[i+1]-W.Y[i])/4};}
