'use strict';
// ===== طريق بأربعة مسارات في كل اتجاه، لا ينتهي، وسط الحشيش =====
{const L=2400,COP=3,X0=850,HW=17.5;
 const g=(z,c,w)=>Math.exp(-(((z-c)/w)**2));
 // أغلبه مستقيم: منعرجان خفيفان ومنعرجان خطيران
 const cx=z=>{const f=((z%L)+L)%L;return X0+45*g(f,450,170)+58*g(f,1150,75)-52*g(f,1330,75)-30*g(f,1900,160);};
 TRACKDATA.road8={nx:0,nz:0,cell:16,k:'',path:Array.from({length:61},(_,i)=>[cx(i*L/60),i*L/60])};
 TRACKS.push({id:'road8',name:'',diff:3,desc:'أربعة مسارات في كل اتجاه، بلا نهاية، مع منعرجات خطيرة',free:1,loop:1});
 function build(q){
  const info=TRACKS.find(t=>t.id==='road8'),P=[],Y=[],Tn=[],Nr=[],N=L*COP/4+1;
  for(let i=0;i<N;i++){const z=i*4,d=(cx(z+1)-cx(z-1))/2,l=Math.hypot(d,1);P.push([cx(z),z]);Y.push(0);Tn.push([d/l,1/l]);Nr.push([-1/l,d/l]);}
  const chunks=[],ch=(z,l='b')=>{const k=(z/160)|0;return(chunks[k]||(chunks[k]={b:new Builder(),t:new Builder()}))[l];};
  let seed=31;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const at=(i,o,y)=>[P[i][0]+Nr[i][0]*o,y,P[i][1]+Nr[i][1]*o];
  for(let z=0;z<L;z+=40){const b=ch(z),col=[[.3,.55,.18],[.34,.58,.2],[.28,.5,.17]][(z/40)%3];
   for(const[a,c]of[[-420,-90],[-90,0],[0,90],[90,420]])b.quad([X0+a,-.06,z],[X0+c,-.06,z],[X0+c,-.06,z+40],[X0+a,-.06,z+40],col,3);}
  for(let i=0;i<L/4;i++){const j=i+1,b=ch(P[i][1]),band=(u,v,y,col,m)=>b.quad(at(i,u,y),at(i,v,y),at(j,v,y),at(j,u,y),col,m);
   band(-HW,HW,0,[.19,.2,.23],1);
   const bend=Math.abs(Tn[j][0]-Tn[i][0])>.022;
   for(const s of[-1,1]){band(s*.75,s*.98,.02,[.96,.75,.15],9);band(s*16.55,s*16.8,.02,[.93,.93,.9],9);
    if(i%3<2)for(const o of[4.85,8.75,12.65])band(s*(o-.11),s*(o+.11),.02,[.93,.93,.9],9);
    band(s*HW,s*(HW+2),-.01,[.33,.33,.35],10);
    for(const[y0,y1]of[[.45,.7],[.82,1.02]])b.quad(at(i,s*(HW-.1),y0),at(j,s*(HW-.1),y0),at(j,s*(HW-.1),y1),at(i,s*(HW-.1),y1),[.74,.77,.81],10);
    const p=at(i,s*(HW-.03),0);b.box(p[0],0,p[2],.07,1,.07,[.4,.42,.46],10);
    if(bend&&i%2===0){const m=at(i,s*(HW+1),0);b.box(m[0],0,m[2],.08,2,.08,[.3,.3,.32],10);b.box(m[0],1.3,m[2],.12,.8,.55,[.9,.12,.08],6,Math.atan2(Tn[i][1],Tn[i][0]));}
    b.quad(at(i,s*.42,0),at(j,s*.42,0),at(j,s*.17,.9),at(i,s*.17,.9),i%2?[.73,.72,.68]:[.69,.68,.65],0);}
   band(-.17,.17,.9,[.8,.79,.75],0);}
  // قليل من الأشجار
  for(let n=0;n<[14,24,36,50][q.detail];n++){const z=6+rnd()*(L-12),s=rnd()<.5?-1:1,x=cx(z)+s*(27+rnd()*70),k=.9+rnd()*.8,b=ch(z,'t'),col=[.17+rnd()*.08,.38+rnd()*.12,.15];
   b.box(x,-.1,z,.2*k,1.8*k,.2*k,[.34,.25,.16],0);for(let lv=0;lv<3;lv++){const r=(2.2-lv*.55)*k,h=(1.2+lv*1.25)*k;for(let a=0;a<7;a++){const u=a/7*6.283,v=(a+1)/7*6.283;b.tri([x+Math.cos(u)*r,h,z+Math.sin(u)*r],[x+Math.cos(v)*r,h,z+Math.sin(v)*r],[x,h+2.1*k,z],col,8);}}}
  const mk=b=>{if(!b.n)return null;const m=b.mesh();flatNormals(m,b);return m;};
  const base=chunks.map((c,k)=>({x:cx(k*160+80),z:k*160+80,m:mk(c.b),mt:mk(c.t)})),list=[];
  for(let c=0;c<COP;c++)for(const o of base)list.push({x:o.x,z:o.z+c*L,m:o.m,mt:o.mt,M:T(0,0,c*L)});
  W={id:'road8',period:L,detail:q.detail,info,P,Y,T:Tn,Nr,N,chunks:list,lamps:[],bumps:[],len:L*COP,lanes:[2.9,6.8,10.7,14.6],hi:16.3,nocp:1};
 }
 const bw=buildWorld;buildWorld=function(id,q){if(id!=='road8')return bw(id,q);if(W&&W.id===id&&W.detail===q.detail)return;if(W)W.chunks.forEach(c=>{freeMesh(c.m);freeMesh(c.mt);freeMesh(c.mh);});build(q);};
}
// أسماء الطرقات بالأرقام
TRACKS.forEach((t,i)=>t.name='طريق '+(i+1));
