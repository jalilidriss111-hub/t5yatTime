'use strict';
// ===== الدخلات الجانبية من طريق التجوال: مقام الشهيد، وبني تامو ← الشريعة =====
window.SIDE=(()=>{
const SL=160,HW=10,ASPH=[.19,.2,.23],WHITE=[.93,.93,.9],RED=[.72,.33,.2],STEEL=[.62,.64,.68],GREEN=[.04,.36,.18],BLUE=[.08,.3,.68];
const WALL=[[.95,.93,.88],[.91,.86,.75],[.87,.83,.75],[.97,.97,.95],[.77,.62,.46],[.95,.93,.88]];
const hash=n=>{let s=(n*7919+13)%2147483647;return()=>(s=(s*16807)%2147483647)/2147483647;};
let S=null,D=null,jW=null,busy=false,msgAt='';
// ---- أماكن الدخلات على طريق الذهاب فقط ----
function exits(){const I=window.journeyInfo&&journeyInfo();if(!W||!W.journey||!I)return[];
 const g=k=>I.segs.find(x=>x.k===k),a=g('algiers'),b=g('blida');
 const o=g('oran');if(!o||!a||!b)return[];
 // في الرجعة (وهران ← العاصمة) دخلة سانتا كروز بعد الانطلاق بشوية، على اليمين
 if(W.rev)return[{id:'cruz',s:W.len-(o.s0+1400),t:'سانتا كروز'}];
 return[{id:'cruz',s:o.s0+300,t:'سانتا كروز'},{id:'maqam',s:Math.round(a.s0+Math.min(600,(a.s1-a.s0)*.5)),t:'مقام الشهيد'},{id:'chrea',s:b.s0+1200,t:'بني تامو - الشريعة'}];}
// journey/oran يعطيو إحداثيات الذهاب (s,lat)، والمخارج بإحداثيات الاتجاه الحالي
const cur=s=>W&&W.rev?W.len-s:s;
const gap=x=>{const s=cur(x);return exits().some(e=>s>e.s-204&&s<e.s+480);};
const skip=(x,l)=>{const s=cur(x),lat=W&&W.rev?-l:l;return lat>0&&exits().some(e=>(lat<75&&s>e.s-240&&s<e.s+160)||(lat<260&&s>e.s-90&&s<e.s+520));};
const mk=b=>{if(!b.n)return null;const m=b.mesh();flatNormals(m,b);return m;};
// ---- فتحة الخروج واللافتات في طريق التجوال ----
let ramps=null,rampsW=null;
function buildRamps(){return exits().map(e=>{const b=new Builder(),at=(s,lat,y)=>{const r=roadAt(s,lat);return[r.x,r.y+y,r.z];};
 const edge=s=>s<e.s-200?21.5:s<e.s-60?21.5+(s-(e.s-200))/140*12.5:34;
 for(let s=e.s-200;s<e.s-60;s+=4){const a=edge(s),c=edge(s+4);
  b.quad(at(s,21.4,.012),at(s,a,.012),at(s+4,c,.012),at(s+4,21.4,.012),ASPH,1);
  b.quad(at(s,a-.3,.045),at(s,a,.045),at(s+4,c,.045),at(s+4,c-.3,.045),WHITE,9);
  b.quad(at(s,a+.4,.5),at(s+4,c+.4,.5),at(s+4,c+.4,1),at(s,a+.4,1),[.74,.77,.81],10);}
 // حاجز ظاهر بعد الدخلة (بلا جدار مخفي)
 for(let s=e.s+60;s<e.s+232;s+=4){b.quad(at(s,21.9,.45),at(s+4,21.9,.45),at(s+4,21.9,.98),at(s,21.9,.98),[.74,.77,.81],10);if(s%8<4){const p=at(s,21.95,0);b.box(p[0],p[1],p[2],.07,1,.07,[.4,.42,.46],10);}}
 for(let s=e.s-100;s<e.s-62;s+=18){for(const d of[-1,1])b.quad(at(s,27.5,.05),at(s+7,27.5+d*3.2,.05),at(s+9,27.5+d*3.2,.05),at(s+2.4,27.5,.05),WHITE,9);}
 const sg=[...SGN.side(b,at,e.s-220,23.5,31,{t:e.t,sub:'بعد 200 متر',arrow:'exit'}),...SGN.side(b,at,e.s-70,36,43.5,{t:e.t,sub:'دخلة',arrow:'exit'})];
 const c=roadAt(e.s-150,23);return{s:e.s,x:c.x,z:c.z,sg,m:mk(b)};});}
// ---- بيانات العالم الجانبي ----
const bin=(s,T_)=>{const a=un64(s,Uint8Array);return new T_(a.buffer,a.byteOffset,a.byteLength/T_.BYTES_PER_ELEMENT);};
function dataChrea(){const d=SIDE_DATA,pts=bin(d.p,Float32Array),n=d.n,P=[],Y=[];for(let i=0;i<n;i++){P.push([pts[i*3],pts[i*3+1]]);Y.push(pts[i*3+2]);}
 const gk=bin(d.gk,Int16Array),gy=bin(d.gy,Int16Array),gc=bin(d.gc,Uint8Array),gi=bin(d.gi,Uint16Array),G=new Map(),byChunk=[];
 for(let k=0;k<gi.length;k++){G.set(gk[k*2]+','+gk[k*2+1],k);(byChunk[gi[k]]||(byChunk[gi[k]]=[])).push([gk[k*2],gk[k*2+1]]);}
 const v=(x,z)=>{const k=G.get(x+','+z);return k===undefined?null:{p:[x*d.cell,gy[k]/10,z*d.cell],c:[gc[k*3]/255,gc[k*3+1]/255,gc[k*3+2]/255]};};
 const bld=[];for(const b of d.b)(bld[(b[6]/40)|0]||(bld[(b[6]/40)|0]=[])).push(b);
 const sn=bin(d.snow,Float32Array),L=d.legAt*4,end=(n-1)*4;
 return{P,Y,v,byChunk,bld,cell:d.cell,snow:i=>sn[Math.max(0,Math.min(n-1,i|0))],town:s=>s<L,
  signs:[[120,'بني تامو ترحب بكم','الشريعة 28 كم'],[2600,'بني تامو','البليدة ← الشريعة',BLUE],[L-200,'البليدة','الشريعة 18 كم'],[L+2500,'الحظيرة الوطنية للشريعة','حافظوا على الطبيعة'],
   [L+(sn.findIndex((x,i)=>i>d.legAt&&x>.25)-d.legAt)*4,'طريق الثلج','سوق بحذر',BLUE],[end-2500,'الشريعة','محطة التزلج ↑'],[end-300,'ترجعو للطريق السيار','تهلاو',BLUE]]};}
function dataMaqam(){const P=[],Y=[];let x=0,z=0,psi=0;const R=88,arc=R*3.1416,n=Math.round((600+arc+450)/4);let cx=0,cz=0,a0=0;
 for(let i=0;i<n;i++){const s=i*4;P.push([x,z]);const k=Math.max(0,Math.min(1,s/600));Y.push(34*k*k*(3-2*k)*Math.min(1,(n*4-s)/450));
  if(i===150){a0=psi;cx=x-Math.cos(psi)*R;cz=z+Math.sin(psi)*R;}if(s>=600&&s<600+arc)psi-=4/R;else if(s<600)psi=.14*Math.sin(s/600*6.283);x+=Math.sin(psi)*4;z+=Math.cos(psi)*4;}
 const cell=20,byChunk=[],seen=new Map();
 for(let i=0;i<n;i+=4){const gx=Math.round(P[i][0]/cell),gz=Math.round(P[i][1]/cell);for(let a=-16;a<=16;a++)for(let b=-16;b<=16;b++){const key=(gx+a)+','+(gz+b);if(a*a+b*b>256||seen.has(key))continue;
   const X=(gx+a)*cell,Z=(gz+b)*cell;let best=1e9,y=0,low=1e9,j0=0;for(let j=0;j<n;j+=3){const q=(P[j][0]-X)**2+(P[j][1]-Z)**2;if(q<best){best=q;y=Y[j];j0=j;}if(q<34*34)low=Math.min(low,Y[j]);}
   const d=Math.sqrt(best),dc=Math.hypot(X-cx,Z-cz);let h=Math.min(y,low)-.8-Math.max(0,d-60)*.07;if(dc<R+150){const base=Math.min(y,low),top=Math.min(low,Y[150]);h=(dc<R+10?top:base+(top-base)*smooth((d-34)/90))-.8-Math.max(0,dc-R-95)*.08;}
   const g=[[.3,.46,.22],[.36,.5,.24],[.62,.58,.5]][Math.abs(a*7+b*3)%3];seen.set(key,{p:[X,h,Z],c:g});(byChunk[(j0/40)|0]||(byChunk[(j0/40)|0]=[])).push([gx+a,gz+b]);}}
 return{P,Y,v:(x,z)=>seen.get(x+','+z),byChunk,bld:[],cell,snow:()=>0,town:()=>true,monument:{x:cx,z:cz,y:Y[150]-.55,r:R,
   // اتجاه القوس: من بدايته (نحو المركز) حتى نهايته
   t0:Math.atan2(P[150][1]-cz,P[150][0]-cx),t1:Math.atan2(P[150+Math.floor(arc/4)][1]-cz,P[150+Math.floor(arc/4)][0]-cx),tm:Math.atan2(P[150+Math.floor(arc/8)][1]-cz,P[150+Math.floor(arc/8)][0]-cx)},
  signs:[[90,'رياض الفتح','مقام الشهيد ↑',BLUE],[520,'مقام الشهيد','المجد والخلود لشهدائنا'],[n*4-280,'ترجعو للطريق السيار','تهلاو',BLUE]]};}
// ---- سانتا كروز: طريق جبلي طالع 110 م حتى ساحة الكنيسة فوق السحاب ----
function dataCruz(){const P=[],Y=[],R=70,H=110,La=1200,arc=R*3.1416,n=Math.round((La+arc+160)/4);let x=0,z=0,psi=0,cx=0,cz=0;
 for(let i=0;i<n;i++){const s=i*4;P.push([x,z]);const k=Math.min(1,s/La);Y.push(H*(k*.6+k*k*(3-2*k)*.4));
  if(i===300){cx=x-Math.cos(psi)*R;cz=z+Math.sin(psi)*R;}if(s>=La&&s<La+arc)psi-=4/R;else if(s<La)psi=.75*Math.sin(s/300*6.2832);x+=Math.sin(psi)*4;z+=Math.cos(psi)*4;}
 const cell=20,byChunk=[],seen=new Map();
 for(let i=0;i<n;i+=4){const gx=Math.round(P[i][0]/cell),gz=Math.round(P[i][1]/cell);for(let a=-12;a<=12;a++)for(let b=-12;b<=12;b++){const key=(gx+a)+','+(gz+b);if(a*a+b*b>144||seen.has(key))continue;
   const X=(gx+a)*cell,Z=(gz+b)*cell;let best=1e9,y=0,low=1e9,j0=0;for(let j=0;j<n;j+=3){const q=(P[j][0]-X)**2+(P[j][1]-Z)**2;if(q<best){best=q;y=Y[j];j0=j;}if(q<34*34)low=Math.min(low,Y[j]);}
   const d=Math.sqrt(best),dc=Math.hypot(X-cx,Z-cz);let h=dc<R-8?H-.8:Math.min(y,low)-.8-Math.max(0,d-18)*1.3;h=Math.max(-3,h);if(X<cx-168)h=-9;
   const g=[[.32,.42,.2],[.56,.48,.34],[.64,.56,.42]][Math.abs(a*7+b*3)%3];seen.set(key,{p:[X,h,Z],c:g});(byChunk[(j0/40)|0]||(byChunk[(j0/40)|0]=[])).push([gx+a,gz+b]);}}
 return{P,Y,v:(x,z)=>seen.get(x+','+z),byChunk,bld:[],cell,snow:()=>0,town:()=>false,monument:{kind:'cruz',x:cx,z:cz,y:H-.55,r:R},
  signs:[[90,'جبل المرجاجو','سانتا كروز ↑',BLUE],[700,'سانتا كروز','سوق بحذر في المنعرجات'],[1100,'وهران الباهية','منظر بانورامي ↑']]};}
// الكنيسة والتمثال والقلعة فوق القمة، ووهران والبحر والسحاب تحتك
function cruz(){const mw=S.D.monument,m=mw.raw,b=new Builder(),cl=new Builder(),rnd=hash(57),R=m.r,H=110,y0=mw.y;
 const W_=(x,z,y)=>{const q=S.tw(x,z);return[q[0],S.hy+y,q[1]];},M_=(u,v,y)=>W_(m.x+u,m.z+v,H+y);
 const box=(u,v,y,du,dv,h,col)=>{const c=[[u-du,v-dv],[u+du,v-dv],[u+du,v+dv],[u-du,v+dv]];for(let i=0;i<4;i++){const a=c[i],d=c[(i+1)%4];b.quad(M_(a[0],a[1],y),M_(d[0],d[1],y),M_(d[0],d[1],y+h),M_(a[0],a[1],y+h),col,14);}b.quad(...c.map(a=>M_(a[0],a[1],y+h)),col,0);};
 const lathe=(u,v,y,prof,n,col)=>{for(let i=0;i<prof.length-1;i++)for(let k=0;k<n;k++){const q=(j,a)=>{const t=a/n*6.2832;return M_(u+Math.cos(t)*prof[j][0],v+Math.sin(t)*prof[j][0],y+prof[j][1]);};b.quad(q(i,k),q(i,k+1),q(i+1,k+1),q(i+1,k),col,14);}};
 const STONE=[.86,.72,.48],ST2=[.76,.6,.4],CREAM=[.95,.88,.7],WHITE=[.97,.98,1],DK=[.16,.13,.11];
 for(let k=0;k<40;k++){const a=k/40*6.2832,c=(k+1)/40*6.2832,r=R-18;b.tri(M_(0,0,.15),M_(Math.cos(a)*r,Math.sin(a)*r,.15),M_(Math.cos(c)*r,Math.sin(c)*r,.15),[.78,.72,.6]);}
 // الكنيسة (قدّام، جهة الطريق)
 box(14,4,0,9,13,8,CREAM);box(14,4,8,9.5,13.5,.6,STONE);for(let k=-3;k<=3;k++)box(23.05,4+k*3.4,1.5,.1,.8,3.4,DK);
 lathe(14,4,8.6,[[6,0],[6,3],[6.4,3.5],[5.6,5.6],[4.2,7.3],[2.4,8.5],[.8,9]],18,WHITE);
 // البرج وفوقه تمثال العذراء
 box(20,-18,0,4,4,22,STONE);box(20,-18,22,4.6,4.6,1,CREAM);box(20,-18,23,3,3,7,STONE);box(20,-18,30,3.6,3.6,.8,CREAM);
 for(const s of[-1,1]){box(24.05,-18+s*1.4,9,.1,.7,7,DK);box(23.05,-18+s*1.2,24.5,.1,.6,4,DK);}
 lathe(20,-18,30.8,[[2.4,0],[1.8,1.4],[1.2,2.4]],10,CREAM);lathe(20,-18,33,[[1.8,0],[1.6,1.4],[1.3,4.4],[1.1,6.6],[1.3,8.6],[.9,9.4],[.45,9.8]],14,WHITE);
 lathe(20,-18,42.6,[[.45,0],[.75,.45],[.8,1.1],[.6,1.7],[.3,2.1],[0,2.2]],12,WHITE);
 for(const s of[-1,1])b.quad(M_(20,-18+s*1,41.6),M_(21.5,-18+s*4.2,39),M_(21.5,-18+s*4,38.1),M_(20,-18+s*.9,39),WHITE,0);
 // أروقة الكنيسة، والمجمع ذو الصحن والقبيبات والصومعة كيما في الصورة
 for(let k=-3;k<=3;k++){box(24.6,4+k*3.4,0,.5,.35,5.4,WHITE);box(24.6,4+k*3.4+1.7,5,.5,1.8,.9,WHITE);}
 for(const[u,v,du,dv]of[[12,24,14,2.5],[12,41,14,2.5],[0,32.5,2.5,6],[24,32.5,2.5,6]]){box(u,v,0,du,dv,6,CREAM);box(u,v,6,du+.3,dv+.3,.5,STONE);}
 for(let k=0;k<7;k++){box(0+k*4,43.6,1.4,.8,.1,2.8,DK);lathe(k*4,41,6.5,[[1.9,0],[1.6,1.1],[.9,1.8],[.1,2.1]],10,WHITE);}
 lathe(12,24,6.5,[[3.4,0],[3.4,1.4],[2.8,3],[1.6,4.1],[.2,4.6]],14,WHITE);
 box(27,39,0,2.4,2.4,18,STONE);box(27,39,18,3,3,.8,CREAM);box(27,39,18.8,1.7,1.7,4,STONE);lathe(27,39,22.8,[[2,0],[1.4,1.4],[.2,2.6]],8,WHITE);
 // القلعة وراها
 const F=[[-36,-27],[-8,-33],[-4,-6],[-10,28],[-35,23],[-41,0]];box(-23,-3,0,13,20,3,ST2);
 for(let i=0;i<F.length;i++){const a=F[i],c=F[(i+1)%F.length];b.quad(M_(a[0],a[1],0),M_(c[0],c[1],0),M_(c[0],c[1],13),M_(a[0],a[1],13),STONE,14);
  for(let k=1;k<8;k++){const f=k/8,u=a[0]+(c[0]-a[0])*f,v=a[1]+(c[1]-a[1])*f;box(u,v,13,.9,.9,1.4,STONE);if(k%2)box(u,v,6,.6,.6,1.8,DK);}
  lathe(a[0],a[1],-2,[[5,0],[4.2,11],[4.4,18],[4.4,19],[0,19]],7,ST2);}
 // درابزين الساحة
 for(let k=0;k<64;k++){const a=k/64*6.2832,u=Math.cos(a)*(R-18.5),v=Math.sin(a)*(R-18.5);box(u,v,0,.3,.3,1.1,CREAM);}
 // ---- وهران تحت: المدينة ثم الميناء ثم البحر ----
  const Z0=m.z+230,xs=m.x-165,zS=Z0+1250,flat=(x0,x1,z0,z1,y,col,mat=0)=>b.quad(W_(x0,z0,y),W_(x1,z0,y),W_(x1,z1,y),W_(x0,z1,y),col,mat);
 // خط الساحل: رأس صخري غرب الجبل، حوض الميناء، والساحل يكمل مع المدينة
 const K=[[-1900,-430],[-700,-330],[-350,-200],[-150,-165],[240,-165],[340,-80],[800,-55],[1080,-60],[1180,-190],[1500,-60],[3100,90]];
 const xc=z=>{const d=z-m.z;let i=0;while(i<K.length-2&&d>K[i+1][0])i++;const[a,u]=K[i],[c,v]=K[i+1];return m.x+u+(v-u)*Math.max(0,Math.min(1,(d-a)/(c-a)));};
 flat(m.x-3200,m.x+2200,m.z-1900,Z0+3000,-4.2,[.1,.27,.45],7);
 for(let z=m.z-1800;z<Z0+2400;z+=50){const q=(x,zz,y)=>W_(x,zz,y),a=xc(z),c=xc(z+50);b.quad(q(a,z,-4),q(m.x+1900,z,-4),q(m.x+1900,z+50,-4),q(c,z+50,-4),[.55,.52,.44],0);
  b.quad(q(a-9,z,-3.7),q(a+3,z,-3.7),q(c+3,z+50,-3.7),q(c-9,z+50,-3.7),z-m.z<300?[.6,.5,.36]:[.72,.7,.66],0);}
 // حاجز الأمواج الطويل، الأرصفة، القوارب والحاويات
 const blk=(x,z,hw,h,hd,col,y=-4.2)=>{const p=W_(x,z,y);b.box(p[0],p[1],p[2],hw,h,hd,col,0,S.ang);};
 for(let i=0;i<=8;i++)blk(xc(m.z+270)-i*22,m.z+270+i*9,16,2.6,9,[.66,.62,.54]);
 blk(m.x-345,m.z+780,9,2.6,440,[.7,.66,.58]);blk(m.x-345,m.z+1232,5,11,5,[.93,.93,.9]);
 for(let k=0;k<5;k++){const z=m.z+430+k*140,x=xc(z);blk(x-65,z,68,2.2,20,[.62,.6,.56]);
  for(let j=0;j<7;j++)for(const s of[-1,1]){blk(x-22-j*16,z+s*30,3.5,2,8,[.95,.96,.98]);}
  if(k<3)for(let j=0;j<8;j++)for(let q=0;q<2;q++)blk(x-20-j*13,z-9+q*18,5,3+((rnd()*3)|0)*2,3.2,[[.75,.2,.14],[.12,.35,.6],[.2,.5,.3],[.85,.6,.15]][(rnd()*4)|0],-2);}
 // طرق المدينة (ديكور) وأعمدة الإنارة
 const RX=[],RZ=[],free=(x,z,r)=>{const p=W_(x,z,0);return x>xc(z)+16&&clear(p[0],p[2],r)&&hwDist(p[0],p[2])>=r+14;};
 for(let x=xs+120;x<m.x+1500;x+=186)RX.push(x);for(let z=m.z-1400;z<zS-40;z+=192)RZ.push(z);
 const lamps=new Builder(),street=(x,z,dx,dz,len)=>{for(let s=0;s<len;s+=48){const ax=x+dx*s,az=z+dz*s,ex=ax+dx*48,ez=az+dz*48;if(!free(ax+dx*24,az+dz*24,46))continue;
   const q=(u,v,y)=>W_(ax+dx*u+dz*v,az+dz*u-dx*v,y),y=dx?-3.65:-3.7;b.quad(q(0,-9,y),q(48,-9,y),q(48,9,y),q(0,9,y),[.2,.21,.24],10);
   b.quad(q(6,-.45,y+.05),q(30,-.45,y+.05),q(30,.45,y+.05),q(6,.45,y+.05),[.93,.93,.88],9);
   for(const v of[-10,10]){const p=q(24,v,-4);b.box(p[0],p[1],p[2],.25,8,.25,[.35,.37,.4],10);lamps.box(p[0],p[1]+8,p[2],2.2,1.4,2.2,[1,.82,.45],6);
    const g=(du,dv)=>q(24+du,v+dv,y+.12);lamps.quad(g(-4,-3),g(4,-3),g(4,3),g(-4,3),[.55,.42,.2],6);}}};
 for(const x of RX)street(x,m.z-1500,0,1,zS-m.z+1500);for(const z of RZ)street(m.x-430,z,1,0,m.x+1500-(m.x-430));
 const WALLS=[[.95,.93,.88],[.93,.87,.74],[.97,.97,.95],[.83,.72,.56],[.9,.9,.92]],near=(v,L,r)=>L.some(c=>Math.abs(v-c)<r);
 // القريبة: عمارات وهرانية متلاصقة (بيضاء، سطوح بحاشية، قرميد)، البعيدة: كتل وأبراج
 const house=(x,z,w,d,h,col,style)=>{const p=W_(x,z,-4),y=p[1];
  b.box(p[0],y,p[2],w,h,d,col,18,S.ang,[.84,.81,.75]);
  if(style<.4){const r=(u,v,yy)=>{const q=W_(x+u,z+v,-4);return[q[0],q[1]+yy,q[2]];},c=[.74,.36,.2],a1=r(-w,-d,h),a2=r(w,-d,h),a3=r(w,d,h),a4=r(-w,d,h),r1=r(0,-d,h+w*.5),r2=r(0,d,h+w*.5);
   b.quad(a1,r1,r2,a4,c,0);b.quad(a2,a3,r2,r1,c,0);b.tri(a1,a2,r1,col,0);b.tri(a3,a4,r2,col,0);}
  else{b.box(p[0],y+h,p[2],w+.5,.8,d+.5,[.93,.9,.84],0,S.ang,[.74,.7,.63]);if(style<.75){const q=W_(x+w*.4,z-d*.3,-4);b.box(q[0],y+h+.8,q[2],1.8,2.4,1.8,[.86,.85,.82],0,S.ang);}}};
 const grid=(sx,sz,NEAR)=>{for(let gx=m.x-420;gx<=m.x+1500;gx+=sx)for(let gz=m.z-1500;gz<zS-30;gz+=sz){const R_=Math.hypot(gx-m.x,gz-m.z);if(R_<200||(R_<620)!==NEAR||rnd()<.1)continue;
   const x=gx+rnd()*6,z=gz+rnd()*6,long=rnd()<.5,w=NEAR?(long?14+rnd()*3:7+rnd()*3):8+rnd()*8,d=NEAR?(long?7+rnd()*3:14+rnd()*3):8+rnd()*8;
   if(near(x,RX,w+11)||near(z,RZ,d+11)||x-w<xc(z)+10||!free(x,z,40))continue;
   if(NEAR)house(x,z,w,d,11+rnd()*16,WALLS[(rnd()*5)|0],rnd());else{const p=W_(x,z,-4);b.box(p[0],p[1],p[2],w,12+rnd()*rnd()*46,d,WALLS[(rnd()*5)|0],18,S.ang,rnd()<.4?[.72,.33,.2]:[.8,.78,.74]);}}};
 grid(34,36,true);grid(50,52,false);
 // بواخر في البحر
 for(const[x,z,l]of[[-520,m.z-80,44],[-780,m.z+420,62],[-470,m.z+900,40],[-620,m.z+1350,50],[-240,m.z+700,34]]){const p=W_(m.x+x,z,-4);b.box(p[0],p[1],p[2],9,7,l,[.16,.2,.34],0,S.ang+.12);b.box(p[0],p[1]+7,p[2],6,6,l*.3,[.95,.95,.96],0,S.ang+.12);}
 // سيارات المدينة
 const carM=[[.85,.1,.1],[.92,.93,.95],[.12,.25,.6],[.95,.7,.1],[.15,.15,.17]].map(c=>{const k=new Builder();k.box(0,.5,0,2.8,2.2,6,c,10);k.box(0,2.7,-.6,2.4,1.9,3,[.2,.28,.35],10);const q=k.mesh();flatNormals(q,k);return q;});
 const kl=new Builder();for(const s of[-1,1]){kl.box(s*1.7,1.4,6.1,.9,.9,.2,[1,.96,.8],6);kl.box(s*1.7,1.4,-6.1,.8,.8,.2,[1,.12,.08],6);}
 kl.quad([-3,.2,4.5],[3,.2,4.5],[4,.2,15],[-4,.2,15],[.5,.45,.3],6);const lightM=kl.mesh();flatNormals(lightM,kl);
 const cars=[];for(let i=0;i<56;i++){const along=i%2,dir=(i>>1)%2?1:-1,L=along?RX:RZ,line=L[(rnd()*Math.min(5,L.length-(along?0:0)))|0];
  const lz=along?null:RZ[Math.max(0,Math.min(RZ.length-1,((m.z-RZ[0])/192|0)+((rnd()*9)|0)-3))];
  cars.push({along,dir,c:along?line:lz,a:along?m.z-700:m.x-200,len:along?1600:1100,o:rnd()*1600,v:9+rnd()*9,m:(rnd()*5)|0});}
 const lm=lamps.mesh();flatNormals(lm,lamps);
 const city={carM,lightM,lm,cars,free};
 // ---- السحاب: تحت القمة ----
 for(let n=0;n<30;n++){const a=rnd()*6.2832,r=300+rnd()*650,cx=m.x+Math.cos(a)*r,cz=m.z+Math.sin(a)*r,c=W_(cx,cz,28+rnd()*18);if(!clear(c[0],c[2],45)||hwDist(c[0],c[2])<70)continue;
  for(let q=0;q<4;q++){const ox=(rnd()-.5)*50,oz=(rnd()-.5)*40,rx=14+rnd()*22,ry=4+rnd()*4,p=(i,j)=>{const t=i/8*6.2832,f=j/4*3.1416-1.5708;return[c[0]+ox+Math.cos(f)*Math.cos(t)*rx,c[1]+Math.sin(f)*ry,c[2]+oz+Math.cos(f)*Math.sin(t)*rx*.7];};
   for(let i=0;i<8;i++)for(let j=0;j<4;j++)cl.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),[1,1,1],0);}}
 const mm=b.mesh();flatNormals(mm,b);const cm=cl.mesh();flatNormals(cm,cl);const O=W_(m.x,m.z,H);return{x:O[0],z:O[2],m:mm,cl:cm,city};}
// أعمدة وسيارات المدينة اللي تحت
function drawCity(E,u,C){const I=T(0,0,0),night=E.night>0;if(night)drawMesh(u,C.lm,I);
 for(const c of C.cars){const s=(c.o+time*c.v)%c.len,p=c.a+(c.dir>0?s:c.len-s),side=c.dir*4.2,x=c.along?c.c-side:p,z=c.along?p:c.c+side;if(!C.free(x,z,30))continue;
  const a=S.tw(x,z),d=S.tw(x+(c.along?0:c.dir),z+(c.along?c.dir:0)),fx=d[0]-a[0],fz=d[1]-a[1],M=T(a[0],S.hy-3.6,a[1]);M[0]=fz;M[2]=-fx;M[8]=fx;M[10]=fz;
  drawMesh(u,C.carM[c.m],M);if(night)drawMesh(u,C.lightM,M);}}
// ---- تحويل بيانات الطريق الجانبي إلى مكانها الحقيقي: منحدر الدخول + الطريق + دوران + رجوع + منحدر الخروج ----
const smooth=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
function normals(P_){const n=P_.length,Tn=[],Nr=[];for(let i=0;i<n;i++){const a=P_[Math.max(0,i-1)],b=P_[Math.min(n-1,i+1)],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;Tn.push([x/l,z/l]);Nr.push([-z/l,x/l]);}return{T:Tn,Nr};}
const path=(kind,P_,Y)=>Object.assign({kind,P:P_,Y},normals(P_));
const hwDist=(x,z)=>{let m=1e9;const H=S.hw;for(let i=0;i<H.length;i++){const d=(H[i][0]-x)**2+(H[i][1]-z)**2;if(d<m)m=d;}return Math.sqrt(m);};
function prepare(e){
 const d=e.id==='maqam'?dataMaqam():e.id==='cruz'?dataCruz():dataChrea();
 // منحدر الدخول بإحداثيات الطريق السيار (s,l)
 const inP=[],inY=[];let s=e.s-60,l=23.5;const inSL=[];
 for(let i=0;i<=80;i++){const r=roadAt(s,l);inP.push([r.x,r.z]);inY.push(r.y);inSL.push([s,l]);const th=.9*smooth((i*4+2)/280);s+=Math.cos(th)*4;l+=Math.sin(th)*4;}
 const end=inP[80],pre=inP[79];let dx=end[0]-pre[0],dz=end[1]-pre[1];const dl=Math.hypot(dx,dz);dx/=dl;dz/=dl;const hy=inY[80];
 const tw=(x,z)=>[end[0]+x*dz+z*dx,end[1]-x*dx+z*dz],ti=(X,Z)=>{const a=X-end[0],b=Z-end[1];return[a*dz-b*dx,a*dx+b*dz];};
 const roadP=d.P.map(p=>tw(p[0],p[1])),roadY=d.Y.map(y=>y+hy),n=roadP.length;
 // دوران في آخر الطريق: 60° يمين ثم 300° يسار ثم 60° يمين
 const loopP=[roadP[n-1]],loopY=[roadY[n-1]];{const q=roadP[n-2];let x=roadP[n-1][0],z=roadP[n-1][1],h=Math.atan2(x-q[0],z-q[1]);const R=25;
  for(const[ang,sg]of[[1.0472,-1],[5.236,1],[1.0472,-1]]){const m=Math.max(1,Math.round(R*ang/4)),st=ang/m,c=2*R*Math.sin(st/2);for(let i=0;i<m;i++){h+=sg*st/2;x+=Math.sin(h)*c;z+=Math.cos(h)*c;h+=sg*st/2;loopP.push([x,z]);loopY.push(roadY[n-1]);}}
  loopP[loopP.length-1]=roadP[n-1];}
 // منحدر الرجوع: قوس من الاتجاه المعاكس حتى يندمج مع الطريق السيار
 const outP=[end],outY=[hy];let os=inSL[80][0],ol=inSL[80][1];{const t0=Math.PI+.9,sw=Math.PI-.9,R=(ol-23.5)/(1+Math.cos(.9)),m=Math.round(R*sw/4),st=sw/m,c=2*R*Math.sin(st/2);
  const put=()=>{const r=roadAt(os,ol);outP.push([r.x,r.z]);outY.push(r.y);};
  for(let i=0;i<m;i++){const th=t0+(i+.5)*st;os+=Math.cos(th)*c;ol+=Math.sin(th)*c;put();}
  const l1=ol,s1=os;for(let i=1;i<=25;i++){os=s1+i*4;ol=l1+(13-l1)*smooth(i/25);put();}}
 const hw=[],hash={hash:new Map()};for(let v=e.s-800;v<e.s+900;v+=8){const r=roadAt(v,0);hw.push([r.x,r.z,r.y]);}
 const paths=[path('in',inP,inY),path('road',roadP,roadY),path('loop',loopP,loopY),path('out',outP,outY)];
 // مسار السياقة
 const P_=inP.slice(),Y=inY.slice(),map=[];for(let i=0;i<inP.length;i++)map.push([0,i]);
 const add=(k,i)=>{P_.push(paths[k].P[i]);Y.push(paths[k].Y[i]);map.push([k,i]);};
 for(let i=1;i<n;i++)add(1,i);for(let i=1;i<loopP.length;i++)add(2,i);for(let i=n-2;i>=0;i--)add(1,i);for(let i=1;i<outP.length;i++)add(3,i);
 // شبكة الفراغ: ما نبنيوش فوق الطرق
 const all=[];for(const q of paths)q.P.forEach((p,i)=>all.push([p[0],p[1],q.Y[i]]));
 all.forEach((p,i)=>{const k=Math.floor(p[0]/48)+','+Math.floor(p[1]/48);if(!hash.hash.has(k))hash.hash.set(k,[]);hash.hash.get(k).push(i);});
 const chunks=[],cmap=paths.map((q,k)=>{const out=[];for(let c=0;c*40<q.P.length-1;c++){const p=q.P[Math.min(q.P.length-1,c*40+20)],o={x:p[0],z:p[1],m:null,mt:null,mh:null,sn:null,M:T(0,0,0),on:false,path:k,k:c};out.push(o);chunks.push(o);}return out;});
 let mo=null;if(d.monument){const w=tw(d.monument.x,d.monument.z);mo={x:w[0],z:w[1],y:d.monument.y+hy,r:d.monument.r,raw:d.monument};}
 const D_=Object.assign({},d,{monument:mo,v:(i,j)=>{const a=d.v(i,j);if(!a)return null;const w=tw(a.p[0],a.p[2]);return{p:[w[0],a.p[1]+hy,w[1]],c:a.c};}});
 // تغطية الثلج تدريجية على 600 متر
 let first=-1;for(let i=0;i<n;i++)if(d.snow(i)>.25){first=i;break;}
 const cover=i=>first<0?0:smooth((i-first+60)/170);
 const N=normals(P_),len=(P_.length-1)*4,a=inP.length-1,b=a+n-1,c=b+loopP.length-1,z=c+n-1;
 S={e,D:D_,paths,map,cmap,chunks,hw,hy,hash,tw,ti,ang:Math.atan2(-dx,dz),inSL,endS:os,endL:13,cover,first,mon:null,a,b,c,z,
  w:{id:'side',side:e.id,detail:jW.detail,info:Object.assign({},jW.info,{loop:0,free:1,park:0,name:e.id==='cruz'?'سانتا كروز':e.id==='maqam'?'مقام الشهيد':'بني تامو ← الشريعة'}),P:P_,Y,T:N.T,Nr:N.Nr,N:P_.length,chunks:[],lamps:[],bumps:[],len,period:len,nocp:1,hi:8.8,lo:1.35,
   noAds:s=>{const i=s/4;return i<a+20||(i>b-20&&i<c+20)||i>z-20;}}};
 S.all=all;D=S.D;if(mo)S.mon=d.monument.kind?cruz():monument();if(e.id==='cruz'){S.w.far=5000;S.w.fog=.1;}}
// ---- بناء قطعة من العالم الجانبي ----
function roadLow(x,z){let m=1e9;const H=S.hash.hash,cx=Math.floor(x/48),cz=Math.floor(z/48);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const n of H.get((cx+i)+','+(cz+j))||[]){const p=S.all[n];if((p[0]-x)**2+(p[1]-z)**2<1600)m=Math.min(m,p[2]-.9);}
 for(const p of S.hw)if((p[0]-x)**2+(p[1]-z)**2<1600)m=Math.min(m,p[2]-.9);return m;}
const inG=(x,z)=>!!S.garden&&Math.hypot(x-S.garden[0],z-S.garden[1])<S.garden[2];
const clear=(x,z,r)=>{const H=S.hash.hash,cx=Math.floor(x/48),cz=Math.floor(z/48);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const n of H.get((cx+i)+','+(cz+j))||[]){const p=S.all[n];if((p[0]-x)**2+(p[1]-z)**2<r*r)return false;}return true;};
function groundY(x,z){const c=D.cell,q=S.ti(x,z),i=Math.floor(q[0]/c),j=Math.floor(q[1]/c),a=D.v(i,j),b=D.v(i+1,j),d=D.v(i,j+1),e=D.v(i+1,j+1);if(!a||!b||!d||!e)return null;const u=q[0]/c-i,v=q[1]/c-j;return(a.p[1]*(1-u)+b.p[1]*u)*(1-v)+(d.p[1]*(1-u)+e.p[1]*u)*v;}
const atP=q=>(s,lat,y)=>{const f=Math.max(0,Math.min(q.P.length-1.001,s/4)),i=f|0,t=f-i,L=(a,b)=>a+(b-a)*t;return[L(q.P[i][0],q.P[i+1][0])+L(q.Nr[i][0],q.Nr[i+1][0])*lat,L(q.Y[i],q.Y[i+1])+y,L(q.P[i][1],q.P[i+1][1])+L(q.Nr[i][1],q.Nr[i+1][1])*lat];};
// ---- طبقة الثلج المكسوة ----
function snowQuad(d,q,cv,y,uv){for(const i of[0,1,2,0,2,3]){const p=q[i],t=uv?uv[i]:[p[0]/7,p[2]/7];d.push(p[0],p[1]+y,p[2],t[0],t[1],cv[i]);}}
function vao(d){if(!d.length)return null;const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
 for(const[i,n,o]of[[0,3,0],[1,2,12],[2,1,20]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,24,o);}gl.bindVertexArray(null);return{vao:v,b,n:d.length/6};}
let sprg=null;const stex={};
function snowInit(){if(sprg)return;sprg=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;layout(location=2) in float k;uniform mat4 VP;out vec2 uv;out vec3 w;out float cv;void main(){uv=a;w=p;cv=k;gl_Position=VP*vec4(p,1.);}`,
 `in vec2 uv;in vec3 w;in float cv;out vec4 o;uniform sampler2D s,ns;uniform vec3 eye,fog,light,car,fwd;uniform float fd,night;void main(){
 float n=texture(ns,w.xz/23.).g*.6+texture(ns,w.xz/3.7).g*.4;n=clamp((n-.86)*3.5+.5,0.,1.);
 float a=clamp((cv*1.5-.25-n*.9)*3.,0.,1.);if(a<.02)discard;vec3 c=texture(s,uv).rgb*light;
 if(night>.5){vec3 d=w-car;float r=length(d.xz),k=dot(d.xz/max(r,.1),fwd.xz);c+=texture(s,uv).rgb*vec3(.9,.85,.7)*smoothstep(.8,.97,k)*max(0.,1.-r/55.);}
 float f=1.-exp(-pow(length(eye-w)*fd,2.));o=vec4(mix(c,fog,f),a);}`,['VP','s','ns','eye','fog','fd','light','car','fwd','night']);
 for(const k of['g','r']){const im=new Image();im.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);stex[k]=t;};im.src=SNOW_TEX[k];}}
function drawSnow(E,eye,q){if(!S||S.first<0||!stex.g||!stex.r)return;const cam=main3.lastVP||null;
 const vp=gl.getUniform(main3.p,main3.u.VP);gl.useProgram(sprg.p);const u=sprg.u,li=[0,1,2].map(i=>Math.min(1.02,E.amb[i]*.9+E.sc[i]*.45));
 gl.uniformMatrix4fv(u.VP,false,vp);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.fog,E.fog);gl.uniform1f(u.fd,1.7/q.dist*E.fogK);gl.uniform3fv(u.light,li);gl.uniform1f(u.night,E.night?1:0);
 gl.uniform3f(u.car,P.st.x,P.y,P.st.z);gl.uniform3f(u.fwd,Math.sin(P.st.psi),0,Math.cos(P.st.psi));gl.uniform1i(u.s,6);gl.uniform1i(u.ns,7);
 gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,stex.g);gl.activeTexture(gl.TEXTURE6);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);
 for(const c of S.chunks){if(!c.sn||Math.hypot(c.x-eye[0],c.z-eye[2])>q.dist+200)continue;
  for(const[t,m]of[['g',c.sn[0]],['r',c.sn[1]]])if(m){gl.bindTexture(gl.TEXTURE_2D,stex[t]);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);}}
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(main3.p);}
// منحدرات ودوران: طريق عادي بمسربين
// سانتا كروز: منحدر من حافة الطريق حتى الأرض، باش ما يبانش معلق في الهوا
function skirt(b,at,s,e,l,dir,y0){if(!S||S.e.id!=='cruz')return;const base=S.hy-4.2;
 const col=x=>{const p=at(x,l,y0),h=Math.max(0,p[1]-base),r=Math.min(80,h*.75),m=at(x,l+dir*r*.45,y0),n=at(x,l+dir*r,y0);m[1]=p[1]-h*.5;n[1]=base;return[p,m,n,h];};
 const A=col(s),B=col(e);if(A[3]<1&&B[3]<1)return;
 b.quad(A[0],A[1],B[1],B[0],[.5,.43,.3],0);b.quad(A[1],A[2],B[2],B[1],[.38,.41,.23],0);}
function buildLink(c){const q=S.paths[c.path],at=atP(q),rd=at,b=new Builder(),h=new Builder(),sg=[],sr=[],s0=c.k*160,s1=Math.min((q.P.length-1)*4,s0+160);
 for(let s=s0;s<s1;s+=4){const i=s/4,e=Math.min(s+4,s1),band=(u,v,y,col,m)=>b.quad(at(s,u,y),at(s,v,y),at(e,v,y),at(e,u,y),col,m);
  // عند الالتحام مع الطريق السيار ما نحطوش حاجز فوق مساربو
  const onHw=l=>{const p=at(s,l,0);return hwDist(p[0],p[2])<22.3;},merge=(c.path===0&&s<12)||(c.path===3&&onHw(-.5));
  band(-.4,10,c.path===3?.022:.016,ASPH,1);band(9.15,9.4,.04,WHITE,9);if(!merge)band(.75,.98,.04,[.96,.75,.15],9);if(i%3<2)band(4.72,4.96,.04,WHITE,9);
  if(!(onHw(-.5)||onHw(10))){skirt(b,at,s,e,-.55,-1,0);skirt(b,at,s,e,10.15,1,0);}
  for(const l of[-.55,10.15]){if((l<0&&(merge||(c.path===0&&s<60)))||(c.path===3&&onHw(l)))continue;b.quad(at(s,l,.5),at(e,l,.5),at(e,l,.95),at(s,l,.95),[.74,.77,.81],10);const p=at(s,l,0);b.box(p[0],p[1],p[2],.07,1,.07,[.4,.42,.46],10);}
  if(c.path===2&&S.cover(S.paths[1].P.length-1)>0){const cv=S.cover(S.paths[1].P.length-1);snowQuad(sr,[at(s,-.4,0),at(s,10,0),at(e,10,0),at(e,-.4,0)],[cv,cv,cv,cv],.05,[[-.35,s/3.9],[2.3,s/3.9],[2.3,e/3.9],[-.35,e/3.9]]);}}
 c.m=mk(b);c.mh=mk(h);c.sn=[vao(sg),vao(sr)];c.lamps=[];c.on=true;}
function buildChunk(c){if(c.path!==1)return buildLink(c);
 const k=c.k,q=S.paths[1],at=atP(q),rd=(s,lat)=>{const p=at(s,lat,0),i=Math.min(q.P.length-1,s/4|0);return{x:p[0],y:p[1],z:p[2],yaw:Math.atan2(q.T[i][0],q.T[i][1])};};
 const s0=k*SL,s1=Math.min((q.P.length-1)*4,s0+SL),b=new Builder(),t=new Builder(),h=new Builder(),sg=[],sr=[],rnd=hash(k+3),det=Q().detail,lamps=[];
 for(let s=s0;s<s1;s+=4){const i=s/4,sn=D.snow(i),band=(u,v,y,col,m)=>b.quad(at(s,u,y),at(s,v,y),at(s+4,v,y),at(s+4,u,y),col,m);
  const verge=sn>.3?[.88,.9,.94]:[.4,.38,.34];
  band(-HW,HW,0,ASPH,1);
  const c0=S.cover(i),c1=S.cover(i+1);if(c1>0)for(const d of[-1,1])snowQuad(sr,[at(s,d*.98,0),at(s,d*HW,0),at(s+4,d*HW,0),at(s+4,d*.98,0)],[c0,c0,c1,c1],.05,[[0,s/3.9],[(HW-.98)/3.9,s/3.9],[(HW-.98)/3.9,(s+4)/3.9],[0,(s+4)/3.9]]);
  if(sn>.3)for(const d of[-1,1])snowQuad(sg,[at(s,d*HW,-.01),at(s,d*12.6,-.01),at(s+4,d*12.6,-.01),at(s+4,d*HW,-.01)],[1,1,1,1],.02);
  for(const d of[-1,1]){band(d*9.15,d*9.4,.02,WHITE,9);band(d*.75,d*.98,.02,[.96,.75,.15],9);if(i%3<2)band(d*4.72,d*4.96,.02,WHITE,9);
   band(d*HW,d*12.6,-.01,verge,sn>.3?0:10);b.quad(at(s,d*12.6,-.015),at(s,d*18,-1.7),at(s+4,d*18,-1.7),at(s+4,d*12.6,-.015),sn>.3?[.9,.92,.96]:[.42,.45,.24],0);
   skirt(b,at,s,s+4,d*18,d,-1.7);
   for(const[y0,y1]of[[.45,.7],[.82,1.02]])b.quad(at(s,d*9.9,y0),at(s+4,d*9.9,y0),at(s+4,d*9.9,y1),at(s,d*9.9,y1),[.74,.77,.81],10);
   const p=at(s,d*9.97,0);b.box(p[0],p[1],p[2],.07,1,.07,[.4,.42,.46],10);
   if(i%4===0){const r=at(s,d*9.8,.86);b.box(r[0],r[1],r[2],.04,.12,.09,d>0?[1,.55,.1]:[.92,.94,1],6);}
   b.quad(at(s,d*.42,0),at(s+4,d*.42,0),at(s+4,d*.17,.55),at(s,d*.17,.55),i%2?[.73,.72,.68]:[.69,.68,.65],0);}
  band(-.17,.17,.55,[.8,.79,.75],0);
  if(D.town(s)&&i%12===5){const r=rd(s,0),p=[r.x,r.y,r.z];b.box(p[0],p[1],p[2],.16,9,.16,[.42,.44,.48],10,r.yaw);
   for(const d of[-1,1]){const m=at(s,d*1.6,9),l=at(s,d*3.2,8.86);b.box(m[0],m[1],m[2],.09,.14,1.65,[.42,.44,.48],10,r.yaw);b.box(l[0],l[1],l[2],.3,.18,.42,[1,.9,.65],6,r.yaw);lamps.push({p:l,i,g:r.y});}}}
 const tree=(x,y,z,sz,sn)=>{VEG.put(t,x,y-.3,z,7.4*sz,sn>.3?5+((rnd()*2)|0):[2,3,4,5][(rnd()*4)|0]);};
 // الأرض والأشجار
 const cell=D.cell;
 for(const[i,j]of D.byChunk[k]||[]){const a=D.v(i,j),e=D.v(i+1,j),f=D.v(i+1,j+1),g=D.v(i,j+1);if(!e||!f||!g)continue;
  let col=[0,1,2].map(n=>(a.c[n]+e.c[n]+f.c[n]+g.c[n])/4);const white=col[0]>.55&&col[2]>.55;
  // ألوان القمر الصناعي باهتة: نقويو الخضرة والتربة
  if(!white&&!D.monument){const m=(col[0]+col[1]+col[2])/3;col=[m+(col[0]-m)*1.5,(m+(col[1]-m)*1.5)*1.08,(m+(col[2]-m)*1.5)*.82];}const q=[a.p,e.p,f.p,g.p];
  // الأرض ما تطلعش فوق دوران آخر الطريق
  const lp=S.paths[2],ey=lp.Y[0]-.7;for(let n=0;n<4;n++)if(q[n][1]>ey&&lp.P.some(p=>(p[0]-q[n][0])**2+(p[1]-q[n][2])**2<3600))q[n]=[q[n][0],ey,q[n][2]];let near=1e9;for(const p of q)near=Math.min(near,hwDist(p[0],p[2]));
  // الأرض ما تطلعش فوق أي طريق (الجانبي ولا السيار)
  if(D.monument)for(let n=0;n<4;n++){const c=roadLow(q[n][0],q[n][2]);if(q[n][1]>c)q[n]=[q[n][0],c,q[n][2]];}
  if(near<34)continue;if(near<90)for(let n=0;n<4;n++)if(q[n][1]>S.hy-.6)q[n]=[q[n][0],S.hy-.6,q[n][2]];
  b.quad(q[0],q[1],q[2],q[3],col,white?0:3);
  const cv=[a,e,f,g].map(o=>o.c[0]>.55&&o.c[2]>.55?Math.min(1,.55+D.snow(k*40+20)):0);if(cv.some(v=>v>0))snowQuad(sg,q,cv,.035);
  const forest=col[1]>col[0]*1.02&&col[1]<.62;
  if(!D.monument&&(forest||white)){const m=[1,2,3,4][det];for(let n=0;n<m;n++){if(rnd()>(white?.3:.75))continue;const x=a.p[0]+rnd()*cell,z=a.p[2]+rnd()*cell;if(!clear(x,z,19)||hwDist(x,z)<40||inG(x,z))continue;const y=groundY(x,z),r=Math.max(0,k*40);if(y!==null)tree(x,y,z,.8+rnd()*.8,D.snow(k*40+20));}}
  else if(rnd()<(D.monument?.14:.04)){const x=a.p[0]+rnd()*cell,z=a.p[2]+rnd()*cell;if(clear(x,z,19)&&hwDist(x,z)>40&&!inG(x,z)&&!(D.monument&&Math.hypot(x-D.monument.x,z-D.monument.z)<D.monument.r+100)){const y=groundY(x,z);if(y!==null)tree(x,y,z,.7+rnd()*.6,D.snow(k*40+20));}}}
 // المباني
 const house=(x,z,hx,hz,ang,H,col,red)=>{const ax=Math.cos(ang),az=Math.sin(ang),p=(u,v,y)=>[x+ax*u-az*v,y,z+az*u+ax*v],C=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]];
  let lo=1e9,hi=-1e9;for(const[u,v]of[...C,[0,0],[0,-hz],[0,hz],[-hx,0],[hx,0]]){const q=p(u,v,0);if(!clear(q[0],q[2],16)||hwDist(q[0],q[2])<60||inG(q[0],q[2]))return;const y=groundY(q[0],q[2]);if(y===null)return;lo=Math.min(lo,y);hi=Math.max(hi,y);}
  const top=hi+H,snowy=D.snow(k*40+20)>.3,roof=snowy?[.93,.95,.99]:RED;
  for(let e=0;e<4;e++){const m=C[e],n=C[(e+1)%4];h.quad(p(m[0],m[1],lo-.5),p(n[0],n[1],lo-.5),p(n[0],n[1],top),p(m[0],m[1],top),col,18);}
  if(red){const r=top+2.4;h.quad(p(-hx,-hz,top),p(hx,-hz,top),p(hx*.6,0,r),p(-hx*.6,0,r),roof,0);h.quad(p(hx,hz,top),p(-hx,hz,top),p(-hx*.6,0,r),p(hx*.6,0,r),roof,0);h.tri(p(hx,-hz,top),p(hx,hz,top),p(hx*.6,0,r),roof,0);h.tri(p(-hx,hz,top),p(-hx,-hz,top),p(-hx*.6,0,r),roof,0);}
  else h.quad(p(-hx,-hz,top),p(hx,-hz,top),p(hx,hz,top),p(-hx,hz,top),snowy?roof:[.8,.77,.7],0);};
 (D.bld[k]||[]).forEach((a,n)=>{const w=S.tw(a[0],a[1]);house(w[0],w[1],a[2],a[3],a[4]+S.ang,a[5],WALL[n%6],a[5]<10&&n%3<2);});
 // نعمرو الطريق: ديار بيضاء في المدينة وشاليهات في الشريعة
 const chalet=!D.town(s0)&&(s1>W.len-2600||D.snow(k*40)>.6&&k%5===0);
 if(D.town(s0)||chalet)for(let s=s0+8;s<s1;s+=chalet?36:D.monument?22:26)for(const d of[-1,1]){if(rnd()<(chalet?.45:.15))continue;const r=rd(s,d*(27+rnd()*(chalet?18:42)));
  if(D.monument&&Math.hypot(r.x-D.monument.x,r.z-D.monument.z)<D.monument.r+150)continue;
  house(r.x,r.z,chalet?4:5+rnd()*3,chalet?3.5:4+rnd()*2,r.yaw+rnd()*.3-.15,chalet?3.5:6+rnd()*9,chalet?[.55,.36,.22]:WALL[(rnd()*6)|0],chalet||rnd()<.5);}
 // لوحات فوق المسرب (العمود الأيسر في الوسط والأيمن خارج الحاجز)
 const boards=[];for(const g of D.signs){const s=Math.max(240,g[0]);if(s>=s0&&s<s1)boards.push(...SGN.gantry(h,at,s,0,10.8,[{t:g[1],arrow:'up',w:1.2,col:g[3]===BLUE?'#14509c':undefined},{t:g[2].replace(/ *[↑↗←]/g,''),w:1}],5.6));}
 c.sg=boards;
 c.m=mk(b);c.mt=mk(t);c.mh=mk(h);c.sn=[vao(sg),vao(sr)];c.lamps=lamps;c.on=true;if(W.side)W.lamps=W.lamps.concat(lamps);}
function drop(c){for(const m of[c.m,c.mt,c.mh,...(c.sn||[])])if(m)freeMesh(m);if(c.lamps&&W.side){const Z=new Set(c.lamps);W.lamps=W.lamps.filter(l=>!Z.has(l));}SGN.free(c.sg);c.sg=null;c.m=c.mt=c.mh=c.sn=c.lamps=null;c.on=false;}
// مقام الشهيد ومحيطه (حسب صور الأقمار): ساحة دائرية، حزام أخضر، طريق دائري، دوّار، ساحة رياض الفتح، غابة
function monument(){const mw=S.D.monument,m=mw.raw,v=bin(MAQAM,Int16Array),b=new Builder(),K=1.05,R=m.r,rnd=hash(31),y0=mw.y;
 const P=(a,r,y=0)=>{const q=S.tw(m.x+Math.cos(a)*r,m.z+Math.sin(a)*r);return[q[0],y0+y,q[1]];};
 const W_=(x,z,y=0)=>{const q=S.tw(x,z);return[q[0],y0+y,q[1]];};
 const ring=(r0,r1,y,col,mat,a=0,c=6.2832,n=56)=>{for(let k=0;k<n;k++){const u=a+c*k/n,w=a+c*(k+1)/n;b.quad(P(u,r0,y),P(w,r0,y),P(w,r1,y),P(u,r1,y),col,mat);}};
 const palm=(p,h)=>VEG.put(b,p[0],p[1],p[2],h,(rnd()*2)|0),tree=(p,h)=>VEG.put(b,p[0],p[1],p[2],h,[2,3,3,4,5][(rnd()*5)|0]);
 // مجسم المقام
 const O=W_(m.x,m.z,0),c_=Math.cos(S.ang),s_=Math.sin(S.ang);
 for(let i=0;i<v.length;i+=9){const p=j=>{const x=v[i+j]/100*K,z=v[i+j+2]/100*K;return[O[0]+x*c_-z*s_,O[1]+v[i+j+1]/100*K,O[2]+x*s_+z*c_];};b.tri(p(0),p(3),p(6),[.62,.5,.36],0);}
 // الساحة البيضاء، ثم الحشيش، ثم الممشى والنخيل
 ring(0,44,.05,[.86,.83,.76],0);ring(44,47,.2,[.66,.6,.5],0);ring(47,57,.1,[.25,.45,.18],3);ring(57,R-12,.08,[.78,.74,.66],0);
 for(let k=0;k<34;k++){const a=k/34*6.2832;palm(P(a,R-18,0),7+rnd()*2);if(k%2)tree(P(a+.06,52,0),3.2+rnd());}
 // أدراج عريضة من الساحة حتى الطريق، وموقفين بسور حجري
 for(let k=0;k<12;k++)ring(44+k*2.7,46.4+k*2.7,.16+(11-k)*.04,k%2?[.66,.62,.54]:[.9,.87,.8],0,m.tm-.13,.26,3);
 for(const s of[-1,1]){const a=m.tm+s*1.25-.3;ring(59,R-13,.18,[.33,.34,.37],10,a,.6,10);
  for(let k=0;k<10;k++){const u=a+k*.06,w=u+.06;b.quad(P(u,R-13,0),P(w,R-13,0),P(w,R-13,1.6),P(u,R-13,1.6),[.72,.62,.46],0);if(k%2)ring(61,68,.22,[.92,.92,.9],9,u,.006,1);}}
 // الجهة اللي ما يدورش فيها الطريق: الطريق الدائري مكمّل
 let span=m.t0-m.t1;const d=(a,c)=>Math.atan2(Math.sin(a-c),Math.cos(a-c)),dir=d(m.tm,m.t0)>0?1:-1,sweep=6.2832-(((m.t1-m.t0)*dir)%6.2832+6.2832)%6.2832;
 // يحبس قبل ما يلحق طريق السياقة (كان يدخل فيها ويغطي نصها)
 for(let k=0;k<64;k++){const u=m.t1+sweep*dir*k/64,w=m.t1+sweep*dir*(k+1)/64;if(![u,(u+w)/2,w].every(a=>{const p=P(a,R);return clear(p[0],p[2],21);}))continue;
  for(const[r0,r1,y,col,mat]of[[R-9,R+9,-.05,[.3,.31,.34],10],[R-9,R-8.4,0,[.92,.92,.9],9],[R+8.4,R+9,0,[.92,.92,.9],9]])b.quad(P(u,r0,y),P(w,r0,y),P(w,r1,y),P(u,r1,y),col,mat);}
 // المساحة بين الطريقين: ساحة رياض الفتح ومتحف المجاهد (دائرة غارقة بالماء)
 const af=m.t1+dir*sweep/2,Ac=[m.x+Math.cos(af)*(R+62),m.z+Math.sin(af)*(R+62)];
 const C=(a,r,y)=>W_(Ac[0]+Math.cos(a)*r,Ac[1]+Math.sin(a)*r,y),disc=(r0,r1,y,col,mat)=>{for(let k=0;k<40;k++){const u=k/40*6.2832,w=(k+1)/40*6.2832;b.quad(C(u,r0,y),C(w,r0,y),C(w,r1,y),C(u,r1,y),col,mat);}};
 disc(20,48,.05,[.8,.72,.58],0);disc(16,20,.6,[.9,.87,.8],0);disc(12,16,.15,[.7,.66,.58],0);disc(0,12,.2,[.18,.42,.62],7);disc(0,4,1.2,[.9,.87,.8],0);
 for(let k=0;k<48;k++){const a=k/48*6.2832;if(k%2)palm(C(a,50,0),7.5);if(k%6===0){const p=C(a,34,0);b.box(p[0],p[1],p[2],.4,2.4,.4,[.9,.87,.8],0);}}
 // دوّار صغير بجنب الساحة
 const ar=m.t1+dir*sweep*.97,Q=[m.x+Math.cos(ar)*(R+27),m.z+Math.sin(ar)*(R+27)],D2=(r0,r1,y,col,mat)=>{for(let k=0;k<24;k++){const u=k/24*6.2832,w=(k+1)/24*6.2832,p=(a,r)=>W_(Q[0]+Math.cos(a)*r,Q[1]+Math.sin(a)*r,y);b.quad(p(u,r0),p(w,r0),p(w,r1),p(u,r1),col,mat);}};
 D2(7,14,.1,[.3,.31,.34],10);D2(0,7,.3,[.25,.45,.18],3);palm(W_(Q[0],Q[1],.3),8);
 // حديقة التجارب الحامة: في الجهة المقابلة لرياض الفتح، أوطى من المقام
 const ga=af+Math.PI,gu=[Math.cos(ga),Math.sin(ga)],G=(u,v)=>[m.x+gu[0]*(R+110+u)-gu[1]*v,m.z+gu[1]*(R+110+u)+gu[0]*v];
 const gp=(u,v,y=0)=>{const q=G(u,v),p=W_(q[0],q[1],0),h=groundY(p[0],p[2]);return h===null||hwDist(p[0],p[2])<40||!clear(p[0],p[2],14)?null:[p[0],h+y,p[2]];};
 const flat=(u0,u1,v0,v1,y,col,mat=0)=>{for(let u=u0;u<u1;u+=10)for(let v=v0;v<v1;v+=10){const U=Math.min(u1,u+10),V=Math.min(v1,v+10),q=[gp(u,v,y),gp(U,v,y),gp(U,V,y),gp(u,V,y)];if(q.every(Boolean))b.quad(q[0],q[1],q[2],q[3],col,mat);}};
 flat(0,230,-95,95,.25,[.22,.4,.16],3);
 const SAND=[.85,.77,.6];flat(0,230,-11,11,.45,SAND);for(const u of[40,115,190])flat(u-4,u+4,-95,95,.5,SAND);for(const v of[-52,52])flat(0,230,v-2.5,v+2.5,.5,SAND);
 for(const u of[40,115,190]){const c=gp(u,0,.7);if(!c)continue;for(let k=0;k<20;k++){const a=k/20*6.2832,w=(k+1)/20*6.2832,q=(t,r,y)=>[c[0]+Math.cos(t)*r,c[1]+y,c[2]+Math.sin(t)*r];
   b.quad(q(a,8,0),q(w,8,0),q(w,9,.5),q(a,9,.5),[.9,.87,.8],0);b.quad(q(a,0,.1),q(w,0,.1),q(w,8,.1),q(a,8,.1),[.18,.45,.65],7);}b.box(c[0],c[1],c[2],.6,2.4,.6,[.9,.87,.8],0);}
 for(let u=6;u<230;u+=11)for(const v of[-14,14]){const p=gp(u,v);if(p)palm(p,10+rnd()*3);}
 for(let k=0;k<420;k++){const u=rnd()*226+2,v=(rnd()-.5)*184;if(Math.abs(v)<20||Math.abs(Math.abs(v)-52)<7||[40,115,190].some(c=>Math.abs(u-c)<9))continue;const p=gp(u,v,-.2);if(p)tree(p,6+rnd()*5);}
 // السياج
 for(const[a,c]of[[[0,-96],[230,-96]],[[0,96],[230,96]],[[230,-96],[230,96]],[[0,-96],[0,-12]],[[0,12],[0,96]]]){const L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.round(L/8);let pr=null;
  for(let i=0;i<=n;i++){const p=gp(a[0]+(c[0]-a[0])*i/n,a[1]+(c[1]-a[1])*i/n);if(p){b.box(p[0],p[1],p[2],.5,2.6,.5,[.85,.8,.68],0);if(pr)for(const y of[1,2])b.quad([pr[0],pr[1]+y,pr[2]],[p[0],p[1]+y,p[2]],[p[0],p[1]+y+.2,p[2]],[pr[0],pr[1]+y+.2,pr[2]],[.14,.16,.15],0);}pr=p;}}
 {const q=G(115,0),p=W_(q[0],q[1],0);S.garden=[p[0],p[2],155];}
 // الغابة وراء المقام (شمال القوس) وجنب الطريق الدائري
 for(let k=0;k<520;k++){const a=rnd()*6.2832,r=R+16+rnd()*75,x=m.x+Math.cos(a)*r,z=m.z+Math.sin(a)*r,p=W_(x,z,0);
  if(Math.hypot(p[0]-S.garden[0],p[2]-S.garden[1])<150||Math.hypot(x-Ac[0],z-Ac[1])<58||Math.hypot(x-Q[0],z-Q[1])<18||!clear(p[0],p[2],15)||hwDist(p[0],p[2])<45)continue;const y=groundY(p[0],p[2]);if(y!==null)tree([p[0],y-.2,p[2]],6+rnd()*4);}
 const M=b.mesh();flatNormals(M,b);return{x:O[0],z:O[2],m:M};}
// ---- التحميل التدريجي والالتحام بدون أي انتقال ----
// القطع المطلوبة حول موضع i من مسار السياقة
function want(i,back_,ahead){const set=new Set();for(let v=i-back_;v<=i+ahead+19;v+=20){const m=S.map[Math.max(0,Math.min(S.map.length-1,Math.min(v,i+ahead)))],l=S.cmap[m[0]];set.add(l[Math.min(l.length-1,m[1]/40|0)]);}return set;}
function load(i){const ahead=Math.min(14,Math.ceil((Q().dist+200)/SL))*40,all=S.e.id!=='chrea',keep=all?new Set(S.chunks):want(i,160,ahead+80);
 for(const c of S.chunks)if(c.on&&!keep.has(c))drop(c);let n=0;for(const c of[...want(i,60,ahead),...(all?S.chunks:[])])if(!c.on){buildChunk(c);if(++n>1)return;}}
function traffic_(from){traffic=[];const n=Math.round(Q().traffic*save.set.traffic*1.3);for(let i=0;i<n;i++){const t={};spawnCar(t,from+i*(380/n)+Math.random()*14);traffic.push(t);}}
function unload(){if(!S)return;const cur=W;if(W&&W.side){W=jW;}for(const c of S.chunks)if(c.on)drop(c);if(S.mon){freeMesh(S.mon.m);if(S.mon.cl)freeMesh(S.mon.cl);const C=S.mon.city;if(C)[C.lm,C.lightM,...C.carM].forEach(freeMesh);}S=D=null;}
function commit(u,lat){const w=S.w,i=u/4|0;
 // الطريق السيار القريب يبقى مرسوم حتى نبعدو عليه
 w.hwChunks=jW.chunks.filter(c=>c.on&&Math.hypot(c.x-P.st.x,c.z-P.st.z)<700);
 w.lamps=jW.lamps.slice();for(const c of S.chunks)if(c.lamps)w.lamps=w.lamps.concat(c.lamps);
 w.chunks=w.hwChunks;
 // الحدود لازم تكون من أول لحظة، وإلا السيارة تنقز للحدود الافتراضية
 w.hi=16;w.lo=-18.5;W=w;P.s=u;P.lat=lat;P.idx=i;parts.length=0;traffic_(u+260);
 if(EV){EV.cpOn=false;EV.bus=false;EV.stopS=-1e5;}msgs.push({t:3.5,s:'مرحبا بيك في '+w.info.name});}
function leave(){const lat=S.endL+P.lat;W=jW;P.s=S.endS-(S.w.len-P.s);P.lat=lat;const r=roadAt(P.s,lat);P.idx=r.i;parts.length=0;traffic_(P.s+240);S.done=true;msgs.push({t:3,s:'رجعت للطريق السيار'});}
const bw=buildWorld;buildWorld=function(id,q){unload();return bw(id,q);};
const sm=sim;sim=function(dt){
 if(game.on&&W.journey){W.signHi=20;let hi=20,near=null;
  for(const e of exits()){const d=P.s-e.s;if(d>-900&&d<700)near=e;
   if(d>-200&&d<130){const open=d<-60?20+(d+200)/140*13:d<60?34:d<90?34-(d-60)/30*14:20;hi=Math.max(hi,open);
     if(d<-120&&msgAt!==e.id){msgAt=e.id;msgs.push({t:3.5,s:'↗ دخلة '+e.t+': شد اليمين'});}}}W.hi=hi;
  if(S&&(!near||near.id!==S.e.id))unload();
  if(!S&&near&&P.s<near.s+40){if(window.SIDE_DATA_OK){jW=W;prepare(near);D=S.D;}else if(!busy){busy=true;LD.load('side_data.js').then(()=>{window.SIDE_DATA_OK=true;busy=false;},()=>{busy=false;});}}
  if(S){const d=P.s-S.e.s;
   // قبل الدخلة: نبنيو بداية الطريق الجانبي قطعة في كل إطار
   if(!S.done){for(const c of(S.e.id!=='chrea'?S.chunks:want(0,0,480)))if(!c.on){buildChunk(c);break;}
    if(d>-52&&d<160&&P.lat>19.8){const q=S.paths[0];let bi=0,bd=1e9;for(let i=0;i<79;i++){const v=(q.P[i][0]-P.st.x)**2+(q.P[i][1]-P.st.z)**2;if(v<bd){bd=v;bi=i;}}
     const x=P.st.x-q.P[bi][0],z=P.st.z-q.P[bi][1],u=Math.max(0,bi*4+x*q.T[bi][0]+z*q.T[bi][1]),lat=x*q.Nr[bi][0]+z*q.Nr[bi][1];if(u>7&&lat>-18&&lat<15)commit(u,lat);}}}}
 else if(game.on&&W.side){load(P.idx);
  W.chunks=(W.hwChunks.filter(c=>c.on&&Math.hypot(c.x-P.st.x,c.z-P.st.z)<700));
  const nar=smooth((P.s-60)/120);W.hi=16-7.2*nar;W.lo=-6.5+7.85*nar-12*(1-smooth((P.s-120)/60));if(W.lo===0)W.lo=.01;if(P.s>W.len-30)leave();}
 sm(dt);};
function draw(E,eye,q){const u=main3.u,I=T(0,0,0);
 if(!S&&!W.journey)return;
 // المقام بضباب خفيف باش يبان من بعيد
 if(S&&S.mon){const fd=gl.getUniform(main3.p,u.fogD);gl.uniform1f(u.fogD,fd*.3);gl.uniform1f(u.backK,0);drawMesh(u,S.mon.m,I);if(S.mon.cl&&W.side==='cruz'&&save.set.haze!==false)drawMesh(u,S.mon.cl,I);if(S.mon.city&&W.side==='cruz'&&P.s>500)drawCity(E,u,S.mon.city);gl.uniform1f(u.fogD,fd);gl.uniform1f(u.backK,1);}
 if(W.journey){if(!ramps||rampsW!==W.P){if(ramps)ramps.forEach(r=>{freeMesh(r.m);SGN.free(r.sg);});ramps=buildRamps();rampsW=W.P;SGN.more=ramps;}
  for(const r of ramps)if(P.s>r.s-800&&P.s<r.s+200)drawMesh(u,r.m,I);
  }
 if(S){const R=S.e.id!=='chrea'?1e5:q.dist+450;for(const c of S.chunks)if(c.on&&Math.hypot(c.x-eye[0],c.z-eye[2])<R){if(c.m)drawMesh(u,c.m,c.M);if(c.mt&&save.set.trees)drawMesh(u,c.mt,c.M);if(c.mh&&save.set.bld)drawMesh(u,c.mh,c.M);}}
 if(S){snowInit();drawSnow(E,eye,q);}}
// فوق القمة: وقف السيارة تطلع الكاميرا وتشوف وهران تحتك
const cam0=camera;let told=false;camera=function(eye,at,fov,asp,far,near){
 if(game.on&&S&&W.side==='cruz'){const up=P.s>1200&&P.s<1700;
  if(up&&!told){told=true;msgs.push({t:4,s:'🔭 وقف هنا وشوف وهران تحتك'});}
  if(up&&Math.abs(P.v)<1.5){const m=S.D.monument.raw,a=S.tw(m.x+100,m.z-190),c=S.tw(m.x-120,m.z+180);return cam0([a[0],P.y+85,a[1]],[c[0],P.y-55,c[1]],.95,asp,5000);}}
 else told=false;
 return cam0(eye,at,fov,asp,far,near);};
const xd=XTRA.draw;XTRA.draw=function(E,eye,q){const r=xd.call(XTRA,E,eye,q);draw(E,eye,q);return r;};
// ندف الثلج في جبال الشريعة
const flakes=Array.from({length:260},()=>[Math.random(),Math.random(),Math.random()]);
const xl=XTRA.lights;XTRA.lights=function(add){xl.call(XTRA,add);if(!W.side||!D)return;const sv=D.snow(S.map[P.idx]&&S.map[P.idx][0]===1?S.map[P.idx][1]:0);if(sv<.2)return;const n=flakes.length*Math.min(1,sv*1.3)|0,st=P.st,f=Math.sin(camYaw),g=Math.cos(camYaw);
 for(let i=0;i<n;i++){const[a,b,c]=flakes[i],y=((b-time*(.12+c*.06))%1+1)%1,x=(a-.5)*30+Math.sin(time*1.3+i)*.5,z=4+c*26;sprite(add,[st.x+f*z-g*x,P.y+y*10,st.z+g*z+f*x],[.85,.88,.95],.7,.07);}};
return{gap,skip,exits,get state(){return S;}};
})();
