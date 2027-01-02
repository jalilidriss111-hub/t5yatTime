'use strict';
// ملاعب، جنان، غابات، ماء ومقابر من OSM
const GREENDRAW=(()=>{
const COL=[[.16,.55,.2],[.3,.58,.2],[.14,.34,.13],[.12,.36,.62],[.5,.52,.5],[.55,.52,.4]];
function tree(h,x,z,sz,g=0){h.box(x,g,z,.35*sz,2.2*sz,.35*sz,[.36,.24,.14],0,0);h.box(x,g+2*sz,z,2.4*sz,1.6*sz,2.4*sz,[.13,.38,.14],0,.4);h.box(x,g+3.4*sz,z,1.5*sz,1.2*sz,1.5*sz,[.17,.46,.17],0,1.1);}
// b الأرض، h المجسمات، pts نقاط [x,z]
function one(b,h,k,pts,tri,ht){const y=.012+(k===0?.012:0),Y=(x,z)=>ht?ht(x,z):y,V=(i,dy=0)=>[pts[i][0],Y(pts[i][0],pts[i][1])+dy,pts[i][1]];
 // على الأرض المائلة نقسمو المثلثات الكبيرة
 const put=(p,q,r,d)=>{const L=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1]);if(ht&&d<7&&Math.max(L(p,q),L(q,r),L(r,p))>28){const m=(a,c)=>[(a[0]+c[0])/2,(a[1]+c[1])/2],a=m(p,q),c=m(q,r),e=m(r,p);put(p,a,e,d+1);put(a,q,c,d+1);put(e,c,r,d+1);put(a,c,e,d+1);return;}
  b.tri([p[0],Y(p[0],p[1]),p[1]],[q[0],Y(q[0],q[1]),q[1]],[r[0],Y(r[0],r[1]),r[1]],COL[k],k===3?0:3);};
 for(let i=0;i<tri.length;i+=3)put(pts[tri[i]],pts[tri[i+1]],pts[tri[i+2]],0);
 const n=pts.length;
 if(k===0||k===4){for(let i=0;i<n;i++){const a=pts[i],e=pts[(i+1)%n],L=Math.hypot(e[0]-a[0],e[1]-a[1])||1,nx=-(e[1]-a[1])/L*.25,nz=(e[0]-a[0])/L*.25;
   const ya=Y(a[0],a[1])+.02,ye=Y(e[0],e[1])+.02;b.quad([a[0]+nx,ya,a[1]+nz],[e[0]+nx,ye,e[1]+nz],[e[0]-nx,ye,e[1]-nz],[a[0]-nx,ya,a[1]-nz],[.95,.95,.92],9);
   if(k===4){const c=[.75,.73,.68];h.quad([a[0],ya-1,a[1]],[e[0],ye-1,e[1]],[e[0],ye+7,e[1]],[a[0],ya+7,a[1]],c,0);}}}
 if(k===1||k===2){let m=0;for(let i=0;i<tri.length&&m<40;i+=3){const a=pts[tri[i]],c=pts[tri[i+1]],d=pts[tri[i+2]],A=Math.abs((c[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(c[1]-a[1]))/2,q=Math.min(8,Math.ceil(A/(k===2?250:500)));
   for(let j=0;j<q&&m<40;j++,m++){let u=(j*.618+.21)%1,v=(j*.414+.37)%1;if(u+v>1){u=1-u;v=1-v;}const tx=a[0]+(c[0]-a[0])*u+(d[0]-a[0])*v,tz=a[1]+(c[1]-a[1])*u+(d[1]-a[1])*v;tree(h,tx,tz,.8+(j%3)*.2,ht?ht(tx,tz):0);}}}
}
return{one};
})();
