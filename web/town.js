'use strict';
// ===== قسنطينة مدينة كاملة 1:1 (الشمال فوق): دخلة من طريق الشرق كيما دخلة الشريعة =====
(()=>{
let jW=null,TW=null,data=null,cdata=null,vis=null,busy=false,grid=null,away=false,told=false;
const CELL=50,TILE=200,exitS=()=>EAST.S0+EDATA.at.constantine-250;
const linkOk=()=>!save.race.trip&&!(window.T5YAT_MP_API&&T5YAT_MP_API.mp);
const onHw=()=>W&&W.journey&&+W.east===1&&!W.rev&&linkOk();
const mk=b=>{if(!b.n)return null;const m=b.mesh();flatNormals(m,b);return m;};
const load=()=>{if(cdata||busy)return;busy=true;LD.load('town_constantine.js').then(()=>{cdata=window.TOWNDATA;busy=false;},()=>{busy=false;});};
// ---- بناء المدينة ----
function build(){const R=data.half,tiles=new Map();
 const tile=(x,z)=>{const i=Math.floor(x/TILE),j=Math.floor(z/TILE),k=i+','+j;let c=tiles.get(k);if(!c){c={b:new Builder(),h:new Builder(),x:(i+.5)*TILE,z:(j+.5)*TILE};tiles.set(k,c);}return c;};
 for(let x=-R-TILE;x<R+TILE;x+=TILE)for(let z=-R-TILE;z<R+TILE;z+=TILE){const g=[[.44,.5,.27],[.5,.52,.3],[.54,.5,.32]][Math.abs((x/TILE*7+z/TILE*3)|0)%3];
  tile(x+1,z+1).b.quad([x,0,z],[x+TILE,0,z],[x+TILE,0,z+TILE],[x,0,z+TILE],g,3);}
 const COL=[[.17,.18,.2],[.18,.19,.21],[.2,.21,.23],[.21,.22,.24],[.23,.24,.25],[.28,.27,.26],[.3,.29,.28]];
 grid=new Map();
 for(const s of data.roads){const[x,z,x2,z2,w,t]=s,L=Math.hypot(x2-x,z2-z)||1,nx=-(z2-z)/L*w/2,nz=(x2-x)/L*w/2,ex=(x2-x)/L*w*.3,ez=(z2-z)/L*w*.3,y=.09-t*.006,b=tile((x+x2)/2,(z+z2)/2).b;
  b.quad([x-ex+nx,y,z-ez+nz],[x2+ex+nx,y,z2+ez+nz],[x2+ex-nx,y,z2+ez-nz],[x-ex-nx,y,z-ez-nz],COL[t],1);
  if(t<=3&&L>4)b.quad([x+nx*.04,y+.012,z+nz*.04],[x2+nx*.04,y+.012,z2+nz*.04],[x2-nx*.04,y+.012,z2-nz*.04],[x-nx*.04,y+.012,z-nz*.04],[.93,.93,.9],9);
  for(let i=Math.floor(Math.min(x,x2)/CELL);i<=Math.floor(Math.max(x,x2)/CELL);i++)for(let j=Math.floor(Math.min(z,z2)/CELL);j<=Math.floor(Math.max(z,z2)/CELL);j++){const k=i+','+j;(grid.get(k)||grid.set(k,[]).get(k)).push(s);}}
 const HC=[[.88,.82,.7],[.93,.9,.84],[.8,.68,.54],[.85,.76,.64],[.9,.86,.76],[.78,.74,.68]];
 data.b.forEach(([y,f,tr],n)=>{const h=tile(f[0],f[1]).h,m=f.length/2,V=(i,yy)=>[f[i*2],yy,f[i*2+1]],col=HC[n%6];
  for(let i=0;i<m;i++){const j=(i+1)%m;h.quad(V(i,0),V(j,0),V(j,y),V(i,y),col,21);}
  for(let i=0;i<tr.length;i+=3)h.tri(V(tr[i],y),V(tr[i+1],y),V(tr[i+2],y),n%3?[.68,.5,.4]:[.6,.6,.58],0);});
 for(const[k,f,tr]of data.green||(window.GREEN&&GREEN.town)||[]){const p=[];for(let i=0;i<f.length;i+=2)p.push([f[i],f[i+1]]);const c=tile(f[0],f[1]);GREENDRAW.one(c.b,c.h,k,p,tr);}
 // مسجد الأمير عبد القادر
 const M=data.mosque,H=22,wh=[.93,.9,.83],GOLD=[.72,.6,.36];if(M){const h=tile(...M.dome).h,p=M.p;
  p.forEach((a,i)=>{const e=p[(i+1)%p.length];h.quad([a[0],0,a[1]],[e[0],0,e[1]],[e[0],H,e[1]],[a[0],H,a[1]],wh,0);});
  const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);h.quad([x0+8,H-.1,z0+8],[x1-8,H-.1,z0+8],[x1-8,H-.1,z1-8],[x0+8,H-.1,z1-8],[.85,.82,.75],0);
  const ring=(c,r0,y0,r1,y1,col,n=16)=>{const q=(i,r,y)=>[c[0]+Math.cos(i/n*6.2832)*r,y,c[1]+Math.sin(i/n*6.2832)*r];for(let i=0;i<n;i++){const k=.8+.2*Math.cos(i/n*6.2832);h.quad(q(i,r0,y0),q(i+1,r0,y0),q(i+1,r1,y1),q(i,r1,y1),col.map(v=>v*k),0);}};
  ring(M.dome,15,H,15,38,wh);[[15,38,14,46],[14,46,11,53],[11,53,6,58],[6,58,0,60]].forEach(([a,y,e,z])=>ring(M.dome,a,y,e,z,wh));ring(M.dome,.7,60,0,64,GOLD,6);
  for(const m of M.min){ring(m,5,0,5,70,wh,4);ring(m,6,70,6,73,GOLD,4);ring(m,3.6,73,3.6,92,wh,8);ring(m,4.4,92,4.4,94,GOLD,8);ring(m,2.4,94,2.4,99,wh,8);ring(m,2.4,99,0,103,[.3,.55,.45],8);ring(m,.4,103,0,107,GOLD,6);}}
 // البحر: على يمين خط الساحل (قاعدة OSM)
 for(const[x,z,x2,z2]of data.sea||[]){const L=Math.hypot(x2-x,z2-z)||1,nx=-(z2-z)/L*500,nz=(x2-x)/L*500;tile((x+x2)/2,(z+z2)/2).b.quad([x,.006,z],[x2,.006,z2],[x2+nx,.006,z2+nz],[x+nx,.006,z+nz],[.08,.3,.46],7);}
 // جسر سيدي مسيد: العمودين والكوابل
 if(data.bridge){const[[ax,az],[bx,bz]]=data.bridge,L=Math.hypot(bx-ax,bz-az),tx=(bx-ax)/L,tz=(bz-az)/L,h=tile(ax,az).h,yaw=Math.atan2(tz,tx),P_=(l,o,y)=>[ax+tx*l-tz*o,y,az+tz*l+tx*o],stone=[.78,.68,.5],cab=[.2,.22,.26],yy=l=>3+19*((l-L/2)/(L/2))**2;
  for(const l of[0,L])for(const o of[-7,7]){const p=P_(l,o,0);h.box(p[0],0,p[2],1.4,24,1.4,stone,0,yaw);}
  for(const o of[-6,6])for(let l=0;l<L-1;l+=L/14){const e=l+L/14;h.quad(P_(l,o,yy(l)),P_(e,o,yy(e)),P_(e,o,yy(e)+.5),P_(l,o,yy(l)+.5),cab,0);h.quad(P_(l,o,0),P_(l+.2,o,0),P_(l+.2,o,yy(l)),P_(l,o,yy(l)),cab,0);}}
 const chunks=[...tiles.values()].map(c=>({x:c.x,z:c.z,m:mk(c.b),mt:null,mh:mk(c.h),M:T(0,0,0),on:true}));
 // مسار وهمي مستقيم نحو الشمال: s = z+3000 و lat = -x
 const N=1501,P_=[],Y=[],Tn=[],Nr=[];for(let i=0;i<N;i++){P_.push([0,i*4-3000]);Y.push(0);Tn.push([0,1]);Nr.push([-1,0]);}
 return{id:'town',town:1,detail:jW.detail,info:Object.assign({},jW.info,{loop:0,free:1,park:0,name:vis?vis[1]:'قسنطينة'}),P:P_,Y,T:Tn,Nr,N,chunks,lamps:[],bumps:[],len:(N-1)*4,period:(N-1)*4,nocp:1,hi:4000,lo:-4000};}
const drop=()=>{if(!TW)return;for(const c of TW.chunks){if(c.m)freeMesh(c.m);if(c.mh)freeMesh(c.mh);}TW=null;grid=null;};
const put=(x,z,yaw)=>{const s=P.st;s.x=x;s.z=z;s.psi=camYaw=yaw;s.vx=s.vz=s.r=0;P.s=z+3000;P.lat=-x;P.idx=Math.round(P.s/4);P.y=0;};
const entry=()=>{const[[x,z],[x2,z2]]=data.entry,yaw=Math.atan2(x2-x,z2-z);return{x,z,yaw};};
function enter(){if(!vis)data=cdata;jW=W;TW=build();const v=Math.max(0,P.st.vx*Math.sin(P.st.psi)+P.st.vz*Math.cos(P.st.psi)),e=entry();W=TW;put(e.x+Math.sin(e.yaw)*6,e.z+Math.cos(e.yaw)*6,e.yaw);
 P.st.vx=Math.sin(e.yaw)*Math.min(v,12);P.st.vz=Math.cos(e.yaw)*Math.min(v,12);away=false;traffic=[];parts.length=0;msgs.push({t:4,s:'مرحبا بيك في '+(vis?vis[1]:'قسنطينة · الرجوع من نفس المدخل')});}
const NAMES={algiers:'الجزائر العاصمة',oran:'وهران'};
function visit(k){LD.load('town_'+k+'.js').then(()=>{if(!game.on)return;drop();vis=[k,NAMES[k]];data=window['TOWN_'+k];enter();});}
function leave(){W=jW;drop();const s=exitS()+200,lat=(W.lanes||[2.9])[0];journeyStream(s);const r=roadAt(s,lat);put(r.x,r.z,r.yaw);P.s=s;P.lat=lat;P.y=r.y;P.idx=r.i;told=true;
 traffic=[];for(let i=0;i<10;i++){const t={};spawnCar(t,s+60+i*38);spread(t,14);traffic.push(t);}msgs.push({t:3,s:'رجعت للطريق السيار'});}
// أقرب طريق للسيارة
function nearest(x,z){const ci=Math.floor(x/CELL),cj=Math.floor(z/CELL);let m=null;
 for(let r=1;r<=6&&!m;r+=2)for(let i=ci-r;i<=ci+r;i++)for(let j=cj-r;j<=cj+r;j++)for(const g of grid.get(i+','+j)||[]){const[ax,az,bx,bz,w]=g,dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz),o=d-(w/2+.5);if(!m||o<m.o)m={o,d,px,pz,yaw:Math.atan2(dx,dz)};}
 return m;}
const sm=sim;sim=function(dt){
 if(game.on&&onHw()){const s0=exitS(),d=P.s-s0;
  if(d>-900&&d<300)load();
  if(d<-400||d>200)told=false;
  else if(!told&&d<-60){told=true;msgs.push({t:4,s:'↗ دخلة قسنطينة: شد اليمين'});}
  if(d>-160&&d<70){W.hi=Math.max(W.hi||8.8,34);if(d>-70&&P.lat>21&&cdata){vis=null;enter();return;}}}
 if(game.on&&W.town){traffic=[];if(typeof EV!=='undefined'&&EV){EV.cpOn=false;EV.bus=false;EV.stopS=-1e5;EV.chalT=60;EV.rearT=60;EV.rear=EV.ch=EV.chase=null;EV.state='idle';EV.radar=true;}}
 sm(dt);
 if(!game.on||!W.town)return;
 const s=P.st,m=nearest(s.x,s.z);
 if(m&&m.o>0){const nx=(s.x-m.px)/m.d,nz=(s.z-m.pz)/m.d,vn=s.vx*nx+s.vz*nz;s.x-=nx*m.o;s.z-=nz*m.o;if(vn>0){s.vx-=nx*vn*1.1;s.vz-=nz*vn*1.1;}
  let a=m.yaw-s.psi;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>Math.PI/2)a-=Math.sign(a)*Math.PI;s.psi+=a*Math.min(1,dt*4);}
 const e=entry(),d=Math.hypot(s.x-e.x,s.z-e.z);if(d>60)away=true;else if(away&&d<14&&!vis)leave();};
const bw=buildWorld;buildWorld=function(id,q){if(W&&W.town){W=jW;}drop();vis=null;return bw(id,q);};
// دخلة على طريق الشرق: زفت على اليمين وبوابة خضرا
addEventListener('DOMContentLoaded',()=>{const ex=EAST.extra;EAST.extra=(J,c)=>{ex(J,c);if(+save.race.east!==1||save.race.rev)return;const{s0,s1,b,h,F}=c,S=exitS();
 const at=(s,lat,y)=>{const r=F(s,lat);return[r.x,y,r.z];},edge=s=>s<S-60?21.5+Math.max(0,s-(S-160))/100*12.5:34;
 for(let s=Math.max(S-160,Math.ceil(s0/4)*4);s<Math.min(S+60,s1);s+=4){b.quad(at(s,21.4,.07),at(s,edge(s),.07),at(s+4,edge(s+4),.07),at(s+4,21.4,.07),[.19,.2,.23],1);
  b.quad(at(s,edge(s)-.3,.09),at(s,edge(s),.09),at(s+4,edge(s+4),.09),at(s+4,edge(s+4)-.3,.09),[.93,.93,.9],9);}
 if(S>=s0&&S<s1){const G=[.05,.42,.22],r=F(S,27);for(const l of[21,34]){const p=at(S,l,0);h.box(p[0],0,p[2],.5,7,.5,G,0,-r.yaw);}h.quad(at(S,21,5),at(S,34,5),at(S,34,7),at(S,21,7),G,0);}};
 const cl=VISIT.clear;VISIT.clear=(s,lat)=>cl(s,lat)||(+save.race.east===1&&lat>18&&s>exitS()-200&&s<exitS()+120);});
window.TOWN={exitS,visit};
})();
