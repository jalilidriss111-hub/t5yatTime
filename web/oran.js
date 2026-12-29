'use strict';
// ===== وهران: سانتا كروز والتمثال، أبراج الزجاج، الميناء، الأشجار والحشيش =====
window.ORAN=(()=>{
const MO=864,HL=-114,HH=60,S=1.4,TW=[1650,1745,1840,1935,2030],TH=[72,82,76,88,70];
let G=null,built=null,prg=null;const tex={};
const seg=()=>{const J=window.journeyInfo&&journeyInfo();return W&&W.journey&&J&&J.segs.find(g=>g.k==='oran');};
const inOran=s=>{const g=seg();return !!g&&s>=g.s0&&s<g.s1;};
function skip(s,lat){const g=seg();if(!g)return false;const o=s-g.s0;return (lat<-40&&Math.abs(o-MO)<240)||(lat<0&&lat>-105&&o>1560&&o<2120);}
function load(k,rep){const im=new Image();im.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.activeTexture(gl.TEXTURE0);tex[k]=t;};im.src=OD[k];}
function init(){prg=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;layout(location=2) in float k;uniform mat4 VP;out vec2 uv;out vec3 w;out float l;void main(){uv=a;w=p;l=k;gl_Position=VP*vec4(p,1.);}`,
 `in vec2 uv;in vec3 w;in float l;out vec4 o;uniform sampler2D s;uniform vec3 eye,fog;uniform float fd,li;void main(){vec4 c=texture(s,uv);if(c.a<.4)discard;float f=1.-exp(-pow(length(eye-w)*fd,2.));o=vec4(mix(c.rgb*l*li,fog,f),1.);}`,['VP','s','eye','fog','fd','li']);
 load('tree');load('grass');load('glass',true);}
function vao(d){const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
 for(const[i,n,o]of[[0,3,0],[1,2,12],[2,1,20]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,24,o);}gl.bindVertexArray(null);return{v,b,n:d.length/6};}
function build(g){
 const s0=g.s0,D=g.data,J=journeyInfo();let seed=77;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const B=new Builder(),M=new Builder(),NB=new Builder(),tr=[],gr=[],gs=[];
 const at=(o,lat,y)=>{const r=journeyAt(s0+o,lat);return[r.x,y,r.z];};
 const push=(d,p,u,v,k)=>d.push(p[0],p[1],p[2],u,v,k);
 const card=(d,a,b,c,e,u0,v0,u1,v1,k)=>{push(d,a,u0,v1,k);push(d,b,u1,v1,k);push(d,c,u1,v0,k);push(d,a,u0,v1,k);push(d,c,u1,v0,k);push(d,e,u0,v0,k);};
 const cross=(d,x,y,z,w,h,u0,v0,u1,v1)=>{const a=rnd()*3.14;for(const t of[a,a+1.5708]){const cx=Math.cos(t)*w/2,cz=Math.sin(t)*w/2;card(d,[x-cx,y,z-cz],[x+cx,y,z+cz],[x+cx,y+h,z+cz],[x-cx,y+h,z-cz],u0,v0,u1,v1,.85+rnd()*.25);}};
 const TR=[[.01,.69,.389,.996,1.28],[.397,.652,.701,.996,.89],[.744,.718,.99,.996,.89]];
 const tree=(x,y,z,h)=>{const t=TR[(rnd()*3)|0];cross(tr,x,y-.2,z,h*t[4],h,t[0],t[1],t[2],t[3]);};
 const tuft=(x,y,z)=>{const i=(rnd()*4)|0,w=1.3+rnd()*.9;cross(gr,x,y,z,w,w*.5,i*.25+.002,0,i*.25+.248,1);};
 // ---- جبل المرجاجو ----
 const C=at(MO,HL,0),A=at(MO+4,HL,0),Bn=at(MO,HL+4,0),tx=(A[0]-C[0]),tz=(A[2]-C[2]),tl=Math.hypot(tx,tz),ux=tx/tl,uz=tz/tl,nl=Math.hypot(Bn[0]-C[0],Bn[2]-C[2]),nx=(Bn[0]-C[0])/nl,nz=(Bn[2]-C[2])/nl;
 const P=(u,v,y)=>[C[0]+ux*u+nx*v,y,C[2]+uz*u+nz*v];
 const road=[];for(let o=0;o<g.s1-s0;o+=12)road.push(at(o,0,0));
 const roadD=(x,z)=>{let m=1e9;for(const p of road){const d=(p[0]-x)**2+(p[2]-z)**2;if(d<m)m=d;}return Math.sqrt(m);};
 const smooth=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
 const height=(u,v)=>{const r=Math.hypot(u/170,v/105),base=HH*smooth((1-r)/.68);if(base<=0)return-.3;const p=P(u,v,0);return base*(1+(r>.34?.09*Math.sin(u*.11)*Math.cos(v*.13):0))*smooth((roadD(p[0],p[2])-28)/42)-.3;};
 const N=28,H_=[];for(let i=0;i<=N;i++){H_[i]=[];for(let j=0;j<=N;j++){const u=-170+i*340/N,v=-120+j*240/N;H_[i][j]=[u,v,height(u,v)];}}
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const q=[H_[i][j],H_[i+1][j],H_[i+1][j+1],H_[i][j+1]].map(a=>P(a[0],a[1],a[2])),y=(q[0][1]+q[2][1])/2,steep=Math.abs(q[0][1]-q[2][1])>8;if(y<-.2)continue;
  const col=steep?[.6,.48,.34]:y>HH*.96?[.72,.6,.42]:[[.2,.34,.14],[.24,.38,.16],[.3,.4,.18]][(rnd()*3)|0];B.quad(q[0],q[1],q[2],q[3],col,0);}
 const top=HH-.3,PM=(u,v,y)=>P(u*S,v*S,top+(y-top)*S);
 for(let n=0;n<340;n++){const u=(rnd()-.5)*320,v=(rnd()-.5)*230,r=Math.hypot(u/170,v/120);if(r<.4||r>.95)continue;const y=height(u,v),p=P(u,v,y);if(y>1&&roadD(p[0],p[2])>40)tree(p[0],y,p[2],5+rnd()*4);}
 // ---- أدوات البناء ----
 const box=(u,v,y,du,dv,h,col,m,b)=>{b=b||M;const c=[[u-du,v-dv],[u+du,v-dv],[u+du,v+dv],[u-du,v+dv]];for(let i=0;i<4;i++){const a=c[i],d=c[(i+1)%4];b.quad(PM(a[0],a[1],y),PM(d[0],d[1],y),PM(d[0],d[1],y+h),PM(a[0],a[1],y+h),col,m||0);}b.quad(...c.map(a=>PM(a[0],a[1],y+h)),col,m||0);};
 const lathe=(u,v,y,prof,n,col,sq)=>{for(let i=0;i<prof.length-1;i++)for(let k=0;k<n;k++){const q=(j,a)=>{const t=a/n*6.2832;return PM(u+Math.cos(t)*prof[j][0],v+Math.sin(t)*prof[j][0]*(sq||1),y+prof[j][1]);};M.quad(q(i,k),q(i,k+1),q(i+1,k+1),q(i+1,k),col,0);}};
 // قوس: عمودان وعقد نصف دائري، على واجهة موازية للطريق
 const arch=(u,v,y,w,h,col)=>{box(u-w/2,v,y,.55,.7,h,col);box(u+w/2,v,y,.55,.7,h,col);const R=w/2;for(let k=0;k<8;k++){const a=k/8*3.1416,b=(k+1)/8*3.1416,p=t=>[u+Math.cos(t)*R,y+h+Math.sin(t)*R];for(const dv of[-.7,.7])M.quad(PM(p(a)[0],v+dv,p(a)[1]),PM(p(b)[0],v+dv,p(b)[1]),PM(p(b)[0],v+dv,y+h+R+1),PM(p(a)[0],v+dv,y+h+R+1),col,0);}box(u,v,y+h+R+1,w/2+.55,.8,.7,[.93,.82,.6]);};
 const STONE=[.88,.74,.5],STONE2=[.8,.64,.42],TER=[.74,.4,.24],CREAM=[.95,.87,.68],DK=[.16,.13,.11],WHITE=[.97,.98,1];
 // الساحة المبلطة وسور الأقواس
 box(5,8,top-4,44,27,4.4,STONE2);box(-14,10,top+.4,20,17,.25,TER);
 for(let k=0;k<5;k++)arch(-28+k*7,26,top+.4,5.6,4.2,STONE);
 for(const u of[-33,5])for(let k=0;k<3;k++)box(u,-2+k*10,top+.4,1,4.6,6,STONE);
 box(-14,-8,top+.4,20,2,7,STONE);for(let k=-3;k<=3;k++)box(-14+k*5.4,-5.9,top+.4,1,.15,3.4,DK);
 // برج الأجراس وفوقه تمثال صغير
 const tu=-14,tv=-8;box(tu,tv,top,4.6,4.6,17,STONE);box(tu,tv,top+17,5.2,5.2,1,CREAM);
 for(const[du,dv]of[[-3,-3],[3,-3],[3,3],[-3,3]])box(tu+du,tv+dv,top+18,.8,.8,9,STONE);
 box(tu,tv,top+18,2,2,8,DK);box(tu,tv,top+27,4.4,4.4,1,CREAM);box(tu,tv,top+28,3,3,6,STONE);
 for(const s of[-1,1]){box(tu+s*1.1,tv+3.05,top+29,.6,.1,3.6,DK);box(tu+s*1.3,tv+4.65,top+8,.7,.1,5,DK);}
 lathe(tu,tv,top+34,[[3.4,0],[2.6,1.2],[1,3.4],[.8,4]],8,CREAM);
 lathe(tu,tv,top+38,[[1.2,0],[.9,2],[.75,3.6],[.4,4.2],[.55,4.7],[.5,5.3],[0,5.6]],10,WHITE);
 // الكنيسة بالقبة الكريمية
 const du_=27,dv_=6;box(du_,dv_,top+.4,13,12,7.5,CREAM);box(du_,dv_,top+7.9,13.5,12.5,.7,STONE);
 for(let k=-3;k<=3;k++)box(du_+k*3.6,dv_+12.05,top+2,.8,.1,3,DK);
 lathe(du_,dv_,top+8.6,[[9,0],[9,5],[9.5,5.6],[8.8,6]],18,CREAM);for(let k=0;k<12;k++){const t=k/12*6.2832;box(du_+Math.cos(t)*9.05,dv_+Math.sin(t)*9.05,top+10,.55,.55,2.6,DK);}
 lathe(du_,dv_,top+14.6,[[8.8,0],[8.4,2.4],[7.2,4.7],[5.3,6.6],[2.8,7.9],[.9,8.4]],18,[.93,.82,.57]);lathe(du_,dv_,top+23,[[1.1,0],[1,1.8],[.2,2.8],[.12,4]],8,CREAM);
 // ---- تمثال السيدة الكبير على قاعدته (أقرب للطريق) ----
 const su=-62,sv=42,sy=top+(height(su*S,sv*S)-top)/S-.5;box(su,sv,sy-6,7,7,8,STONE2);
 lathe(su,sv,sy+2,[[5.2,0],[4.4,1],[3.9,9],[4.3,10],[3.6,11]],8,STONE);
 lathe(su,sv,sy+13,[[3.4,0],[3.1,2],[2.5,6],[2.1,9],[2.35,11.5],[2.5,13],[1.9,14.2],[.9,14.9]],14,WHITE,.75);
 lathe(su,sv,sy+27.2,[[.9,0],[1.35,.7],[1.45,1.8],[1.15,2.8],[.55,3.4],[0,3.6]],12,WHITE);
 box(su,sv+1.05,sy+28,.6,.15,1.4,[.86,.82,.8]);
 for(const s of[-1,1]){const a=PM(su+s*2.1,sv,sy+25),b=PM(su+s*4.6,sv+2,sy+21.5),c=PM(su+s*4.2,sv+2,sy+20.3),d=PM(su+s*1.8,sv,sy+21);M.quad(a,b,c,d,WHITE,0);M.quad(a,b,PM(su+s*4.6,sv+.8,sy+21.5),PM(su+s*2.1,sv-1,sy+25),[.88,.9,.94],0);}
 // ---- أبراج الزجاج ----
 TW.forEach((o,n)=>{const h=TH[n],lat=-54,c=[[o-12,lat-10],[o+12,lat-10],[o+12,lat+10],[o-12,lat+10]].map(a=>[at(a[0],a[1],0),a]),Y=(p,y)=>[p[0],y,p[2]];
  for(let i=0;i<4;i++){const a=c[i][0],b=c[(i+1)%4][0],w=Math.hypot(a[0]-b[0],a[2]-b[2]),k=[.72,1,.82,1.08][i];card(gs,a,b,Y(b,h),Y(a,h),0,0,w/34,h/34,k);
   B.quad(Y(a,0),Y(b,0),Y(b,4),Y(a,4),[.72,.75,.8],0);B.quad(Y(a,h),Y(b,h),Y(b,h+2.2),Y(a,h+2.2),[.1,.14,.22],0);
   const off=.12,cx=(c[0][0][0]+c[2][0][0])/2,cz=(c[0][0][2]+c[2][0][2])/2,out=(a[0]+b[0])/2-cx,ou2=(a[2]+b[2])/2-cz,L=Math.hypot(out,ou2),ex=out/L*off,ez=ou2/L*off;
   for(let m=0;m<26;m++){const f=(1+((rnd()*9)|0))/11,y=6+((rnd()*((h-10)/3.4))|0)*3.4,q=(g_,yy)=>[a[0]+(b[0]-a[0])*g_+ex,yy,a[2]+(b[2]-a[2])*g_+ez];NB.quad(q(f,y),q(f+.07,y),q(f+.07,y+1.7),q(f,y+1.7),rnd()<.7?[1,.86,.55]:[.75,.88,1],6);}}
  B.quad(...c.map(a=>Y(a[0],h)),[.12,.14,.18],0);});
 // ---- الميناء: حاجز الأمواج وبواخر ----
 const coast=o=>D.coast[Math.min(D.coast.length-1,Math.max(0,o/100|0))];
 for(let o=420;o<1500;o+=24){const lat=coast(o)+125;const q=(a,l,y)=>at(a,l,y);B.quad(q(o,lat-5,2.2),q(o+24,lat-5,2.2),q(o+24,lat+5,2.2),q(o,lat+5,2.2),[.82,.74,.6],0);for(const s of[-1,1])B.quad(q(o,lat+s*9,-.2),q(o+24,lat+s*9,-.2),q(o+24,lat+s*5,2.2),q(o,lat+s*5,2.2),[.6,.55,.47],0);}
 for(const[o,dl,L,col]of[[560,50,34,[.72,.12,.1]],[760,70,26,[.93,.93,.95]],[1010,45,44,[.1,.14,.25]],[1210,80,22,[.93,.93,.95]],[1350,42,30,[.75,.2,.1]]]){const lat=coast(o)+dl,hull=[[o-L,lat-5],[o+L*.7,lat-5],[o+L,lat],[o+L*.7,lat+5],[o-L,lat+5]];
  for(let i=0;i<5;i++){const a=hull[i],b=hull[(i+1)%5];B.quad(at(a[0],a[1],-.1),at(b[0],b[1],-.1),at(b[0],b[1],4.5),at(a[0],a[1],4.5),col,0);}for(let i=1;i<4;i++)B.tri(at(...hull[0],4.5),at(...hull[i],4.5),at(...hull[i+1],4.5),[.8,.78,.74],0);
  B.quad(at(o-L*.85,lat-3.5,4.5),at(o-L*.35,lat-3.5,4.5),at(o-L*.35,lat-3.5,10),at(o-L*.85,lat-3.5,10),[.96,.96,.97],0);B.quad(at(o-L*.85,lat+3.5,4.5),at(o-L*.35,lat+3.5,4.5),at(o-L*.35,lat+3.5,10),at(o-L*.85,lat+3.5,10),[.96,.96,.97],0);B.quad(at(o-L*.85,lat-3.5,10),at(o-L*.35,lat-3.5,10),at(o-L*.35,lat+3.5,10),at(o-L*.85,lat+3.5,10),[.85,.86,.9],0);}
 // ---- الحشيش والأشجار على طول الطريق ----
 for(let o=0;o<g.s1-s0;o+=1.6){const p=at(o,(rnd()-.5)*6.6,0);tuft(p[0],.1,p[2]);for(const d of[-1,1]){const q=at(o+rnd(),d*(24.8+rnd()*(d<0?15:6)),0);tuft(q[0],-.05,q[2]);}}
 for(let o=10;o<g.s1-s0;o+=11){const lat=-(29+rnd()*46);if(skip(s0+o,lat)&&lat<-36)continue;const p=at(o+rnd()*6,lat,0);tree(p[0],0,p[2],6+rnd()*4);}
 const mk=b=>{const m=b.mesh();flatNormals(m,b);return m;};
 return{g,b:mk(B),m:mk(M),n:mk(NB),tr:vao(tr),gr:vao(gr),gs:vao(gs)};}
function free(){if(!built)return;for(const m of[built.b,built.m,built.n])freeMesh(m);for(const q of[built.tr,built.gr,built.gs]){gl.deleteVertexArray(q.v);gl.deleteBuffer(q.b);}built=null;}
function draw(E,eye){const g=seg();if(!g){free();return;}const fs=W.rev?W.len-P.s:P.s;if(fs<g.s0-800||fs>g.s1+(W.rev?900:150)){free();return;}
 if(!prg)init();if(!built||built.g!==g){free();built=build(g);}
 const u=main3.u,fd=gl.getUniform(main3.p,u.fogD),VP=gl.getUniform(main3.p,u.VP),I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 gl.uniform1f(u.backK,0);gl.uniform1f(u.fogD,fd*.6);drawMesh(u,built.b,I);gl.uniform1f(u.fogD,fd*.35);drawMesh(u,built.m,I);gl.uniform1f(u.fogD,fd*.6);
 if(E.night){gl.uniform1f(u.emis,1);drawMesh(u,built.n,I);}gl.uniform1f(u.fogD,fd);gl.uniform1f(u.backK,1);
 gl.useProgram(prg.p);const U=prg.u;gl.uniformMatrix4fv(U.VP,false,VP);gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.fog,E.fog);gl.uniform1i(U.s,6);gl.activeTexture(gl.TEXTURE6);
 for(const[q,k,f,n]of[[built.gs,'glass',.6,E.night?.22:1],[built.tr,'tree',1,E.night?.3:1],[built.gr,'grass',1,E.night?.3:1]]){if(!tex[k])continue;gl.uniform1f(U.fd,fd*f);gl.uniform1f(U.li,n);gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.bindVertexArray(q.v);gl.drawArrays(gl.TRIANGLES,0,q.n);}
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(main3.p);}
return{draw,skip,inOran};
})();
