'use strict';
// ملاعب، جنان، غابات، ماء ومقابر من OSM
const GREENDRAW=(()=>{
const COL=[[.16,.55,.2],[.3,.58,.2],[.14,.34,.13],[.12,.36,.62],[.5,.52,.5],[.55,.52,.4]];
function tree(h,x,z,sz){h.box(x,0,z,.35*sz,2.2*sz,.35*sz,[.36,.24,.14],0,0);h.box(x,2*sz,z,2.4*sz,1.6*sz,2.4*sz,[.13,.38,.14],0,.4);h.box(x,3.4*sz,z,1.5*sz,1.2*sz,1.5*sz,[.17,.46,.17],0,1.1);}
// b الأرض، h المجسمات، pts نقاط [x,z]
function one(b,h,k,pts,tri){const y=.012+(k===0?.012:0),V=(i,dy=0)=>[pts[i][0],y+dy,pts[i][1]];
 for(let i=0;i<tri.length;i+=3)b.tri(V(tri[i]),V(tri[i+1]),V(tri[i+2]),COL[k],k===3?0:3);
 const n=pts.length;
 if(k===0||k===4){for(let i=0;i<n;i++){const a=pts[i],e=pts[(i+1)%n],L=Math.hypot(e[0]-a[0],e[1]-a[1])||1,nx=-(e[1]-a[1])/L*.25,nz=(e[0]-a[0])/L*.25;
   b.quad([a[0]+nx,y+.01,a[1]+nz],[e[0]+nx,y+.01,e[1]+nz],[e[0]-nx,y+.01,e[1]-nz],[a[0]-nx,y+.01,a[1]-nz],[.95,.95,.92],9);
   if(k===4){const c=[.75,.73,.68];h.quad([a[0],0,a[1]],[e[0],0,e[1]],[e[0],7,e[1]],[a[0],7,a[1]],c,0);}}}
 if(k===1||k===2){let m=0;for(let i=0;i<tri.length&&m<40;i+=3){const a=pts[tri[i]],c=pts[tri[i+1]],d=pts[tri[i+2]],A=Math.abs((c[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(c[1]-a[1]))/2,q=Math.min(8,Math.ceil(A/(k===2?250:500)));
   for(let j=0;j<q&&m<40;j++,m++){let u=(j*.618+.21)%1,v=(j*.414+.37)%1;if(u+v>1){u=1-u;v=1-v;}tree(h,a[0]+(c[0]-a[0])*u+(d[0]-a[0])*v,a[1]+(c[1]-a[1])*u+(d[1]-a[1])*v,.8+(j%3)*.2);}}}
}
return{one};
})();
