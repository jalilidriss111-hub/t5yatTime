'use strict';
// ===== لوحات الطريق: جسر معدني بثلاث لوحات خضراء (حسب مجسم "Highway Sign" لـ haleem - CC-BY-4.0) =====
window.SGN=(()=>{
const M=[.46,.47,.48],D=[.3,.31,.33],tex=new Map();let pg=null;
// عارضة مربعة بين نقطتين
function beam(b,p,q,r,col){const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1,n=d.map(v=>v/l);
 let u=Math.abs(n[1])<.9?[-n[2],0,n[0]]:[1,0,0];const ul=Math.hypot(...u);u=u.map(v=>v/ul*r);const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
 const c=(o,i)=>{const a=[1,-1,-1,1][i],e=[1,1,-1,-1][i];return[o[0]+u[0]*a+w[0]*e,o[1]+u[1]*a+w[1]*e,o[2]+u[2]*a+w[2]*e];};
 for(let i=0;i<4;i++)b.quad(c(p,i),c(p,(i+1)%4),c(q,(i+1)%4),c(q,i),col,10);}
function paint(o,ratio){const key=JSON.stringify([o,ratio.toFixed(2)]);let t=tex.get(key);if(t)return t;
 const H=256,Wd=Math.max(128,Math.min(768,Math.round(H*ratio))),c=document.createElement('canvas');c.width=Wd;c.height=H;const g=c.getContext('2d');
 g.fillStyle=o.col||'#11605a';g.fillRect(0,0,Wd,H);g.strokeStyle='#f4f7f5';g.lineWidth=7;g.beginPath();const r=22,x=9,y=9,w=Wd-18,h=H-18;
 g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.stroke();
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';
 const fit=(s,cy,max,width)=>{let f=max;do{g.font='bold '+f+'px sans-serif';f-=2;}while(g.measureText(s).width>width&&f>16);g.fillText(s,Wd/2,cy);};
 const bottom=o.arrow||o.shield;
 if(o.sub){fit(o.t,bottom?58:92,66,Wd-44);fit(o.sub,bottom?128:178,50,Wd-44);}else fit(o.t,bottom?86:128,78,Wd-44);
 const ay=204;
 if(o.shield){const sx=o.arrow?Wd*.3:Wd/2;g.fillStyle='#c8202c';g.fillRect(sx-44,ay-28,88,56);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(sx-44,ay-28,88,56);g.fillStyle='#fff';g.direction='ltr';g.font='bold 38px sans-serif';g.fillText(o.shield,sx,ay+2);g.direction='rtl';}
 if(o.arrow){const ax=o.shield?Wd*.72:Wd/2;g.save();g.translate(ax,ay);g.rotate(o.arrow==='exit'?Math.PI/4:0);g.fillStyle='#fff';g.beginPath();
  for(const[px,py]of[[0,-36],[30,-4],[11,-4],[11,36],[-11,36],[-11,-4],[-30,-4]])g.lineTo(px,py);g.fill();g.restore();}
 t=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.activeTexture(gl.TEXTURE0);tex.set(key,t);return t;}
function quad(P,t){const d=[];for(const[i,u,v]of[[0,0,1],[1,1,1],[2,1,0],[0,0,1],[2,1,0],[3,0,0]])d.push(...P[i],u,v);
 const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null);return{vao,b,t};}
// at(s,lat,y): نقطة على الطريق. l0,l1: مكان العمودين. boards: [{t,sub,arrow,shield,w}]. H: ارتفاع أسفل الجسر
function gantry(b,at,s,l0,l1,boards,H){const out=[],P=(ds,l,y)=>at(s+ds,l,y),TH=1.3;
 for(const l of[l0,l1]){const base=P(.5,l,0);b.box(base[0],base[1]-.3,base[2],.45,.75,.45,[.55,.55,.53],0);
  let prev=P(.5,l,.3);for(let i=1;i<=3;i++){const n=P(.5,l,i*(H+TH)/3);beam(b,prev,n,.24-i*.035,M);prev=n;}
  const top=P(.5,l,H+3.6);beam(b,prev,top,.07,M);
  for(const d of[-1,1]){const e=P(.5+d*1.5,l,H+4.1);beam(b,top,P(.5+d*.5,l,H+4),.06,M);beam(b,P(.5+d*.5,l,H+4),e,.06,M);const h=P(.5+d*1.8,l,H+3.96);b.box(h[0],h[1],h[2],.2,.16,.2,D,10);b.box(h[0],h[1]-.05,h[2],.14,.05,.14,[1,.9,.65],6);}}
 // الجسر المعدني
 const n=Math.max(3,Math.round((l1-l0)/1.8)),st=(l1-l0)/n;
 for(const ds of[0,1.1])for(const y of[H,H+TH])beam(b,P(ds,l0-.4,y),P(ds,l1+.4,y),.07,M);
 for(let i=0;i<=n;i++){const l=l0+i*st;for(const ds of[0,1.1])beam(b,P(ds,l,H),P(ds,l,H+TH),.045,M);beam(b,P(0,l,H+TH),P(1.1,l,H+TH),.04,D);
  if(i<n){beam(b,P(0,l,H),P(0,l+st,H+TH),.035,D);beam(b,P(0,l,H+TH),P(0,l+st,H),.035,D);}}
 // ممشى وكشافات
 beam(b,P(-.85,l0,H-.1),P(-.85,l1,H-.1),.05,D);for(let i=0;i<=4;i++){const l=l0+.6+(l1-l0-1.2)*i/4;beam(b,P(0,l,H-.1),P(-.85,l,H-.1),.035,D);const p=P(-.8,l,H-.08);b.box(p[0],p[1],p[2],.13,.2,.13,D,10);b.box(p[0],p[1]+.2,p[2],.09,.04,.09,[1,.95,.8],6);}
 // اللوحات
 const gap=.45,usable=l1-l0-1.4-gap*(boards.length-1),sum=boards.reduce((a,o)=>a+(o.w||1),0),y0=H+.15,y1=H+3.15;let l=l0+.7;
 for(const o of boards){const w=usable*(o.w||1)/sum,q=[P(-.18,l,y0),P(-.18,l+w,y0),P(-.18,l+w,y1),P(-.18,l,y1)];
  b.quad(P(-.08,l,y0),P(-.08,l+w,y0),P(-.08,l+w,y1),P(-.08,l,y1),[.5,.52,.53],10);
  const {w:_,...face}=o;out.push(quad(q,paint(face,w/(y1-y0))));l+=w+gap;}
 return out;}
// لوحة جانبية خارج الطريق بنفس التصميم
function side(b,at,s,l0,l1,o){const y0=2.1,y1=5.1;
 for(const l of[l0+.5,l1-.5]){beam(b,at(s+.1,l,-1.2),at(s+.1,l,y0+.6),.13,M);}
 b.quad(at(s-.04,l0,y0),at(s-.04,l1,y0),at(s-.04,l1,y1),at(s-.04,l0,y1),[.5,.52,.53],10);
 return[quad([at(s-.14,l0,y0),at(s-.14,l1,y0),at(s-.14,l1,y1),at(s-.14,l0,y1)],paint(o,(l1-l0)/(y1-y0)))];}
const free=a=>{for(const q of a||[]){gl.deleteVertexArray(q.vao);gl.deleteBuffer(q.b);}};
function draw(E,eye,q){const S=window.SIDE&&SIDE.state,list=[];
 for(const set of[W.chunks,S&&S.chunks,W.journey?api.more:null])for(const c of set||[])if(c.sg&&c.on!==false&&Math.hypot(c.x-eye[0],c.z-eye[2])<q.dist+200)list.push(...c.sg);
 if(!list.length)return;
 if(!pg)pg=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;uniform mat4 VP;out vec2 uv;out vec3 w;void main(){uv=a;w=p;gl_Position=VP*vec4(p,1.);}`,
  `in vec2 uv;in vec3 w;out vec4 o;uniform sampler2D s;uniform vec3 eye,fog,light;uniform float fd;void main(){vec3 c=texture(s,uv).rgb*light;float f=1.-exp(-pow(length(eye-w)*fd,2.));o=vec4(mix(c,fog,f),1.);}`,['VP','s','eye','fog','fd','light']);
 const vp=gl.getUniform(main3.p,main3.u.VP);gl.useProgram(pg.p);const u=pg.u;
 gl.uniformMatrix4fv(u.VP,false,vp);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.fog,E.fog);gl.uniform1f(u.fd,1.7/q.dist*E.fogK);
 gl.uniform3fv(u.light,E.night?[.85,.87,.9]:[0,1,2].map(i=>Math.max(.55,Math.min(1.02,E.amb[i]*.8+E.sc[i]*.45))));gl.uniform1i(u.s,6);gl.activeTexture(gl.TEXTURE6);
 for(const m of list){gl.bindTexture(gl.TEXTURE_2D,m.t);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,6);}
 gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(main3.p);}
const xd=XTRA.draw;XTRA.draw=function(E,eye,q){const r=xd.call(XTRA,E,eye,q);draw(E,eye,q);return r;};
const api={gantry,side,free,more:null};return api;
})();
