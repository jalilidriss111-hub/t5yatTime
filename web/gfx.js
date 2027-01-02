'use strict';
// ===== محرك الرسم WebGL2 =====
const cv=document.getElementById('gl');
const gl=cv.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'});
if(!gl){document.body.innerHTML='<p style="padding:30px">هذا الهاتف لا يدعم WebGL2</p>';throw new Error('no webgl2');}
const QUALITY=[
 {name:'Low',scale:.6,dist:260,shadow:0,bloom:0,msaa:0,rain:250,traffic:7,mirror:1,detail:0},
 {name:'Medium',scale:.85,dist:420,shadow:0,bloom:0,msaa:2,rain:600,traffic:10,mirror:1,detail:1},
 {name:'High',scale:1,dist:480,shadow:1024,bloom:1,msaa:2,rain:1100,traffic:13,mirror:1,detail:2},
 {name:'Ultra',scale:1.35,dist:620,shadow:1024,bloom:1,msaa:2,rain:1300,traffic:15,mirror:1,detail:2}];
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(h);
 if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n);}return{p,u};}
{const d=new Uint8Array(65536);let s=1;for(let i=0;i<65536;i++){s=(s*48271)%2147483647;d[i]=s>>8&255;}
 gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,d);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);}
const VS=`layout(location=0) in vec3 p;layout(location=1) in vec4 c;layout(location=3) in vec3 nrm;
uniform mat4 VP,M,SVP;uniform vec3 eye;out vec3 w,col,nr,rw;out vec4 sp;
// بلا flat: سفاري (Metal) يحاكيها في كل رسمة وتولي بطيئة بزاف. القيمة نفسها في رؤوس المثلث
out float mtv;
void main(){vec4 q=M*vec4(p,1.);w=q.xyz;col=c.rgb;nr=mat3(M)*nrm;rw=q.xyz-eye;mtv=c.a*255.;sp=SVP*q;gl_Position=VP*q;}`;
const main3=prog(VS,`precision highp float;
in highp vec3 w,rw,nr;in vec3 col;in highp vec4 sp;in highp float mtv;out vec4 o;uniform highp mat4 SVP;
uniform highp vec3 eye,hlPos,hlDir;uniform vec3 fogc,sunDir,sunCol,amb,skyTop,paint;
uniform highp vec2 ppos;uniform highp float time,hlRange;uniform vec2 pfwd;uniform float backK,fogD,wet,night,shadowOn,hlPow,tint,emis,detail,brakeGlow,fx;uniform sampler2D atex;
uniform sampler2DShadow smap;uniform sampler2D tA,tG,gTex;
uniform sampler2D tN;
float h21(highp vec2 p){highp float k=dot(p,vec2(127.1,311.7));return fract(sin(k)*43758.5453);}
float noise(highp vec2 p){highp vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(tN,(i+f+.5)/256.,0.).r;}
void main(){
 int mt=int(mtv+.5);
 // الاشتقاق من الموضع النسبي للكاميرا: بعيد عن أصل الخريطة، w يعطي نورمال مشوشة (حبيبات)
 highp vec3 n=normalize(cross(dFdx(rw),dFdy(rw)));highp vec3 v=normalize(eye-w);if(dot(n,v)<0.)n=-n;
 if(dot(nr,nr)>.3){highp vec3 s=normalize(nr);if(dot(s,n)<0.)s=-s;n=s;}
 mediump vec3 base=col;mediump float spec=0.,refl=0.,glow=0.;highp float dist=length(eye-w);
 if(mt==23){ // المقصورة: سماء من النوافذ، ظلام نحو الأرجل، شمس من الزجاج، وأعمدة الإنارة تمر ليلا
   float up=n.y*.5+.5,ao=mix(.55,1.,smoothstep(eye.y-.95,eye.y-.12,w.y));vec3 skyT=mix(vec3(1.),skyTop/max(max(skyTop.r,max(skyTop.g,skyTop.b)),.001),.2);
   vec3 b=col*1.05+.04;vec3 c=b*(amb*mix(vec3(.82,.76,.7),skyT*1.18,up)*ao+sunCol*(.08+.42*max(dot(n,sunDir),0.))*smoothstep(eye.y-.55,eye.y-.1,w.y)+.1*ao);
   c+=sunCol*.1*pow(max(dot(reflect(-v,n),sunDir),0.),24.);
   highp float pass=pow(.5+.5*cos((eye.x+eye.z)*.157),10.);c+=night*(b+.03)*(vec3(.55,.36,.14)*pass*up+vec3(.03,.07,.13)*(1.-up*.5));
   o=vec4(c,1.);return;}
 if(mt==1||mt==9||mt==19){ if(mt==19)base=vec3(.2,.21,.24);
   if(detail>0.&&dist<90.){float g=noise(w.xz*9.);base*=.92+.16*g;if(detail>1.)base*=.93+.14*noise(w.xz*.7);}
   refl=wet*.55;spec=.08+wet*.7;base*=1.-wet*.38; }
 else if(mt==18&&abs(n.y)<.5){ // واجهة بنوافذ مرسومة في الشيدر بدل مثلثات
   highp vec2 t=normalize(vec2(-n.z,n.x)),g=vec2(dot(w.xz,t)/3.,(w.y-.9)/3.2),f=fract(g),a=clamp(fwidth(g),.002,1.);
   #define BOX(lo,hi) (smoothstep(lo-a,lo+a,f)-smoothstep(hi-a,hi+a,f))
   vec2 k=BOX(vec2(.2,.2),vec2(.8,.78)),fr=BOX(vec2(.14,.13),vec2(.86,.84));
   float near=1.-clamp(max(a.x,a.y)*3.-.4,0.,1.),m=k.x*k.y,fm=max(fr.x*fr.y-m,0.),
     cross_=max(1.-smoothstep(.015,.015+a.x,abs(f.x-.5)),1.-smoothstep(.02,.02+a.y,abs(f.y-.49))),
     ledge=1.-smoothstep(.04,.04+a.y,abs(f.y-.97)),ok=step(0.,g.y),glass=step(col.r+.05,col.b);
   base=mix(base,base*.72,max(fm,ledge)*near*ok);
   vec3 pane=mix(vec3(.21,.29,.33),vec3(.17,.31,.43),glass);
   base=mix(base,mix(pane,col*.8,cross_*near),mix(.26,m,near)*ok);
   m*=ok*near;spec=.6*m;refl=(.2+.2*glass)*m;glow=night*mix(.2,m,near)*ok*step(.6,h21(floor(g)))*.85; }
 else if((mt==21||(mt>=64&&mt<96))&&abs(n.y)<.5){ // فاسادات جزائرية: محلات تحت، بالكونات وشباك خشب، ولا طوابق عصرية
   highp vec2 t=normalize(vec2(-n.z,n.x));highp float u=dot(w.xz,t);
   float sty=floor(fract(col.r*7.31+col.g*3.17)*3.),hoff=mt==21?0.:float(mt&15)*3.1/16.;
   highp float yr=mt==21?w.y:(mt<80?mod(w.y-hoff,3.1):w.y-hoff);
   float gf=mt==21?step(w.y,3.3):(mt<80?1.:0.);
   highp vec2 g=vec2(u/(sty==2.?2.4:3.2),(mt==21?(w.y-3.3):(w.y-hoff))/3.1),f=fract(g),a=clamp(fwidth(g),.002,1.);
   float near=1.-clamp(max(a.x,a.y)*3.-.4,0.,1.),id=h21(floor(g)+sty*17.);
   #define BX(x0,x1,y0,y1) ((smoothstep(x0-a.x,x0+a.x,f.x)-smoothstep(x1-a.x,x1+a.x,f.x))*(smoothstep(y0-a.y,y0+a.y,f.y)-smoothstep(y1-a.y,y1+a.y,f.y)))
   float win=0.,frm=0.,sh=0.,bal=0.,rail=0.,band=1.-smoothstep(.035,.035+a.y,f.y);
   if(sty==0.){ win=BX(.32,.68,.14,.8);frm=BX(.27,.73,.1,.86)-win;sh=BX(.16,.31,.14,.8)+BX(.69,.84,.14,.8);
     bal=BX(.1,.9,.04,.11)*step(.45,id);rail=BX(.12,.88,.11,.36)*step(.45,id)*step(.5,fract(u*6.)); }
   else if(sty==1.){ win=BX(.2,.8,.18,.8);frm=BX(.15,.85,.14,.85)-win;bal=BX(0.,1.,0.,.1);rail=BX(0.,1.,.1,.42)*step(.35,id);sh=BX(.2,.8,.55,.8)*step(.65,id); }
   else { win=BX(.12,.88,.24,.76);frm=BX(.08,.92,.2,.8)-win;sh=BX(.12,.5,.24,.76)*step(.7,id); }
   vec3 wood=id<.33?vec3(.14,.36,.5):id<.66?vec3(.16,.38,.26):vec3(.42,.26,.16);
   if(gf<.5){ base=mix(base,base*.75,band*near);base=mix(base,base*1.18+.03,frm*near);
     vec3 pane=mix(vec3(.18,.25,.3),vec3(.5,.58,.66),f.y*.4);base=mix(base,pane,mix(.25,win,near));
     base=mix(base,wood*(.8+.2*step(.5,fract(w.y*9.))),sh*near);
     base=mix(base,base*.62,bal*near);base=mix(base,vec3(.08,.09,.1),rail*near*(sty==1.?.75:1.));
     float m=win*near*(1.-sh);spec=.55*m;refl=.28*m;glow=night*mix(.15,win,near)*step(.6,id)*.85; }
   else { highp float su=u/4.2,sx=fract(su),sid=h21(vec2(floor(su),sty));
     float door=step(.1,sx)*step(sx,.9)*step(yr,2.5),sign=step(.06,sx)*step(sx,.94)*step(2.6,yr)*step(yr,3.05);
     vec3 sc=sid<.25?vec3(.62,.16,.12):sid<.5?vec3(.1,.34,.55):sid<.75?vec3(.12,.42,.24):vec3(.75,.55,.14);
     vec3 shut=sid>.55?vec3(.5,.52,.55)*(.75+.25*step(.5,fract(yr*7.))):mix(vec3(.12,.16,.19),vec3(.32,.38,.42),yr*.3);
     base=mix(base*.86,shut,door*near);base=mix(base,sc,sign*near);glow=night*door*step(sid,.55)*.5*near;spec=.25*door; } }
 else if(mt==20){ // رواق بأقواس مدببة
   highp vec2 t=normalize(vec2(-n.z,n.x));highp vec2 p=vec2(mod(dot(w.xz,t),6.)-3.,mod(w.y,11.));highp float x=abs(p.x);
   highp float d=p.y<6.?x-2.1:length(vec2(x+1.2,p.y-6.))-3.3;float in_=1.-smoothstep(-.08,.08,d),rim=(1.-smoothstep(.3,.45,abs(d-.35)));
   base=mix(base*(1.-.18*rim),vec3(.34,.28,.2)*(.55+.45*smoothstep(0.,8.,p.y)),in_);glow=night*in_*.45;spec=.1; }
 else if(mt==22){ glow=step(.5,fract(time*1.4)); }
 else if(mt==3){ float big=noise(w.xz*.045);base*=.82+.36*noise(w.xz*.09);
   if(col.g>col.r*.78&&col.b<col.g*.86&&abs(n.y)>.6){ vec3 gx=texture(gTex,w.xz*.16).rgb;gx=mix(gx,texture(gTex,w.yx*.045+.37).rgb,.4);base=gx*(1.15+.45*noise(w.xz*.09))*mix(vec3(1.),vec3(1.5,1.18,.85),max(smoothstep(0.,.14,col.r-col.g),.6*smoothstep(.55,.9,big))); }
   else if(col.g>col.r){base=mix(base,base*vec3(1.3,1.08,.72),smoothstep(.45,.85,big));
     if(detail>0.&&dist<110.){float fine=noise(w.xz*3.1)*.6+noise(w.xz*9.7)*.4;base*=1.+(fine-.5)*.75*(1.-dist/110.);}}
   else if(detail>1.&&dist<120.)base*=.88+.24*noise(w.xz*1.4);
   float steep=1.-smoothstep(.72,.9,abs(n.y));
   if(steep>0.){float band=noise(vec2((w.x+w.z)*.12,w.y*.9));base=mix(base,mix(vec3(.55,.47,.36),vec3(.8,.72,.58),band)*(.8+.4*noise(w.xz*.8+w.y)),steep);}
   base*=1.-wet*.2; }
 else if(mt==11){ base*=.8+.3*step(.45,fract(w.y*3.6))+.12*noise(w.xz*2.); spec=.12+wet*.4; }
 else if((mt==2||mt==12||mt==13)&&abs(n.y)<.5){ highp vec2 t=normalize(vec2(-n.z,n.x));highp float u=dot(w.xz,t);
   vec3 tx=mt==13?texture(tG,vec2(u/11.,-w.y/11.)).rgb:texture(tA,vec2(u/10.5,-w.y/24.8)).rgb;
   base=mt==2?tx*(col*.45+.6):tx; if(mt==13){spec=.6;refl=.22;}
   float dark=1.-smoothstep(.35,.55,dot(tx,vec3(.33)));
   glow=night*dark*step(.6,h21(floor(vec2(u/3.5,w.y/3.1))))*.9; }
 else if(mt==4){ base=paint.x<0.?col:paint*(.45+.75*clamp(dot(col,vec3(.33))*1.6,0.,1.));spec=.9;refl=.14+detail*.03; }
 else if(mt==5){ base=mix(vec3(.3,.42,.52),vec3(.015),tint);spec=1.;refl=.45-tint*.2; }
 else if(mt==7){ base=vec3(.12,.3,.42)+.05*noise(w.xz*.3+time*.6);spec=1.;refl=.5; }
 else if(mt==8){ base*=.8+.4*noise(w.xz*2.3+w.y); }
 else if(mt==10){ spec=.5;refl=.15; }
 else if(mt==14){ spec=.12; }
 else if(mt==15){ spec=1.;refl=.28; }
 else if(mt==16){ spec=.6;refl=.25; glow=night*step(.58,h21(floor(vec2((w.x+w.z)/2.6,w.y/3.2))))*.85; }
 if(mt==6){o=vec4(col*emis,1.);return;}
 float sh=1.;
 if(shadowOn>0.){highp vec4 so=SVP*vec4(w+n*.22,1.);highp vec3 s=so.xyz/so.w*.5+.5;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.){if(dist>85.)sh=texture(smap,vec3(s.xy,s.z-.0016));else{float a=0.,px=1./float(textureSize(smap,0).x);
   for(int i=0;i<2;i++)for(int j=0;j<2;j++)a+=texture(smap,vec3(s.xy+(vec2(i,j)-.5)*px*2.4,s.z-.0016));sh=a*.25;}}}
 float ao=1.;
 if(fx>0.&&mt!=4&&mt!=5&&mt!=6&&(dist<85.||mt==7)){ // Ultra: ظل تلامس وخامات إجرائية
   float near=1.-smoothstep(60.,220.,dist),wall=step(abs(n.y),.5);
   if(mt==0||mt==14||mt==18||mt==20||mt==21||(mt>=64&&mt<96))ao=mix(1.,mix(.62,1.,smoothstep(0.,4.5,w.y)),wall);
   if(mt==19){float x=abs(col.r*43.-21.5),trk=exp(-pow((mod(x-6.9,3.9)-1.95)*1.6,2.));base*=1.-.1*trk+(noise(w.xz*7.)-.5)*.22*near;spec=max(spec,.16+.1*trk);}
   else if(mt==14||mt==20){highp vec2 t=normalize(vec2(-n.z,n.x));highp vec2 g=wall>0.?vec2(dot(w.xz,t)/1.8,w.y/.9):w.xz/2.4;g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g);
     base*=1.-.14*near*max(step(f.x,.04),step(f.y,.07));base*=.93+.14*h21(floor(g));}
   else if(mt==0&&n.y>.9&&base.r>.55){highp vec2 g=w.xz/1.4;base*=(1.-.1*near*max(step(fract(g.x),.05),step(fract(g.y),.05)))*(.95+.1*h21(floor(g)));}
   else if(mt==0&&base.r>base.g*1.45&&abs(n.y)>.3&&abs(n.y)<.97)base*=1.-.25*near*step(.6,fract(w.y*2.6));
   else if(mt==8)base*=.72+.56*noise(w.xz*5.+w.y*3.);
   else if(mt==3)base*=.9+.2*noise(w.xz*1.7);
   else if(mt==7){highp vec2 p=w.xz*.55+time*vec2(.5,.3);float a=noise(p),bx=noise(p+vec2(.3,0.))-a,bz=noise(p+vec2(0.,.3))-a;n=normalize(vec3(-bx*.9,1.,-bz*.9));
     float ca=pow(1.-abs(noise(w.xz*.21+time*.4)-noise(w.xz*.27-time*.3)),9.);base+=ca*vec3(.05,.13,.13);spec=1.4;refl=.62;}
 }
 mediump vec3 atx=texture(atex,w.xz*.22).rgb;
 if(mt==1||mt==19){float l=dot(atx,vec3(.3,.55,.15))/0.350;base*=mix(1.,l,1.-.6*smoothstep(60.,240.,dist));}
 float puddle=0.;
 if(mt==1||mt==19){
   float fade=1.-smoothstep(15.,70.,dist);
   if(fade>0.&&detail>0.)n=normalize(n+vec3(atx.r-.35,0.,atx.g-.35)*.16*fade*(1.-wet));
   if(wet>0.&&n.y>.9&&dist<85.){puddle=smoothstep(.56,.74,noise(w.xz*.17)*.7+noise(w.xz*.61)*.3);
     puddle*=1.-smoothstep(65.,85.,dist);base*=1.-.35*puddle;refl=mix(wet*.42,.6,puddle);spec=mix(.6,.85,puddle);}}
 float d=max(dot(n,sunDir),0.)*sh;
 mediump vec3 skyT=mix(vec3(1.),skyTop/max(max(skyTop.r,max(skyTop.g,skyTop.b)),.001),.24);
 mediump vec3 hemi=amb*mix(vec3(.8,.72,.6),skyT*1.1,n.y*.5+.5);
 mediump vec3 c=base*(hemi*ao+sunCol*d*mix(1.,ao,.5));
 if(fx>0.)c=max(mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.12),0.);
 vec3 r=reflect(-v,n);
 if(mt==4||mt==5){mediump float nv=max(dot(n,v),0.),F=(mt==5?.18:.12)+.72*pow(max(1.-nv,0.),4.),day=1.-night*.85;
   mediump vec3 env=mix(fogc*.16,skyTop*1.05,smoothstep(-.05,.3,r.y));
   env=mix(env,fogc*1.15+(sunCol*.3+.1)*day,exp(-pow((r.y-.07)*15.,2.)));
   env+=sunCol*.35*pow(max(dot(r,sunDir),0.),16.)*sh;
   if(mt==4)env*=mix(vec3(1.),base*1.5+.3,.35);
   c=mix(c,env,F);}
 else if(refl>0.){float fr=.25+.75*pow(clamp(1.-dot(n,v),0.,1.),3.);vec3 env=mix(fogc,skyTop,clamp(r.y*1.6,0.,1.));c=mix(c,env,refl*fr);}
 if(mt==4){float rd=max(dot(r,sunDir),0.),rim=1.-max(dot(n,v),0.);
   c+=sunCol*(pow(rd,520.)*2.4)*sh+base*sunCol*pow(rd,10.)*sh*.3+skyT*rim*rim*rim*.07;}
 c+=sunCol*spec*pow(max(dot(r,sunDir),0.),(mt==1||mt==19)?60.:28.)*sh*.6;
 if(mt==1||mt==19){mediump float g1=1.-max(dot(n,v),0.);g1*=g1;c+=(skyT*.05+sunCol*.04)*g1*g1*(1.-night)*(.4+1.6*atx.r);}
 // الأضواء الأمامية
 if(hlPow>0.){highp vec3 q=w-hlPos;vec2 fw=normalize(hlDir.xz);highp float x=dot(q.xz,fw),z=dot(q.xz,vec2(-fw.y,fw.x));
  if(x>0.&&x<hlRange){float hi=step(80.,hlRange);float wd=1.1+x*mix(.2,.12,hi);
   float a=(z-.62)/wd,b=(z+.62)/wd;float lat=min(1.,exp(-a*a*1.6)+exp(-b*b*1.6));
   float far=pow(1.-x/hlRange,1.3)*smoothstep(0.,5.,x);
   highp float hgt=q.y+1.-hlDir.y*x;float cut=mix(1.-smoothstep(.75,1.15,hgt),1.-smoothstep(1.5,3.5+x*.08,hgt),hi);
   float att=lat*far*cut*hlPow;att=att/(1.+att*.45);
   float ndl=.55+.45*max(dot(n,-normalize(q)),0.);
   c+=(base*2.1+.012)*att*ndl*vec3(1.,.95,.84);
   if(wet>0.&&(mt==1||mt==9||mt==19))c+=vec3(1.,.93,.8)*pow(max(dot(reflect(normalize(q),n),v),0.),mix(60.,260.,puddle))*att*(1.+2.*puddle);}}
 c+=vec3(1.,.78,.42)*glow*.95;
 // بقع أعمدة الإنارة مدمجة في الأسفلت (col.r = الموضع العرضي)
 if(mt==19&&night>0.){highp float x=abs(col.r*43.-21.5)-17.6,z=mod(w.z,40.)-20.,p=max(0.,1.-length(vec2(x,z))/8.);c+=vec3(1.,.75,.4)*p*(wet>0.?.2:.3);}
 // إنارة الجامع ليلا
 if(mt==14)c+=night*base*vec3(.9,.68,.34)*.7;
 if(mt==15)c+=night*vec3(1.,.7,.24)*(.25+base.r*.55);
 highp float f=1.-exp(-pow(dist*fogD,2.));
 if(mt==14||mt==15)f*=.4;
 f=max(f,backK*smoothstep(30.,75.,-dot(w.xz-ppos,pfwd)));
 f*=mix(1.,.82,smoothstep(14.,60.,w.y));
 float az=max(dot(normalize(-v.xz+1e-4),normalize(sunDir.xz+1e-4)),0.);
 vec3 haze=fogc+sunCol*vec3(.14,.1,.05)*pow(az,6.)*(1.-night)*(1.-wet);
 o=vec4(mix(c,haze,clamp(f,0.,1.)),1.);}`);
// ===== قيم main3 محفوظة في JS: gl.getUniform يوقف المعالج حتى يكمل الـ GPU (سبب التقطيع) =====
// veg/extras/oran/side/signs تقراها في كل صورة وكل مرآة، فنعطيوهم النسخة المحفوظة
{const u=main3.u,RB=new Map([[u.VP,new Float32Array(16)],[u.fogD,0],[u.hlPow,0],[u.hlRange,0],[u.hlPos,new Float32Array(3)],[u.hlDir,new Float32Array(3)]]);
 const f1=gl.uniform1f.bind(gl),f3=gl.uniform3fv.bind(gl),m4=gl.uniformMatrix4fv.bind(gl),get=gl.getUniform.bind(gl);
 gl.uniform1f=(l,x)=>{if(l===u.fogD||l===u.hlPow||l===u.hlRange)RB.set(l,x);f1(l,x);};
 gl.uniform3fv=(l,v)=>{if(l===u.hlPos||l===u.hlDir)RB.get(l).set(v);f3(l,v);};
 gl.uniformMatrix4fv=(l,t,v)=>{if(l===u.VP)RB.get(l).set(v);m4(l,t,v);};
 gl.getUniform=(p,l)=>p===main3.p&&RB.has(l)?RB.get(l):get(p,l);}
const depth3=prog(VS,`out vec4 o;void main(){o=vec4(1.);}`);
// سماء متدرجة + شمس + غيوم + نجوم
const skyP=prog(`out vec2 q;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);q=p*2.-1.;gl_Position=vec4(q,.9999,1.);}`,
`in vec2 q;out vec4 o;uniform vec3 fwd,rgt,up,skyTop,fogc,sunDir,sunCol;uniform float clouds,night,time,detail;
uniform sampler2D tN;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(tN,(i+f+.5)/256.,0.).r;}
void main(){vec3 d=normalize(fwd+rgt*q.x+up*q.y);float y=max(d.y,0.);
 vec3 c=mix(fogc,skyTop,pow(clamp(y*2.2,0.,1.),.7));
 float s=max(dot(d,sunDir),0.);c+=sunCol*(pow(s,900.)*2.+pow(s,24.)*.28)*(1.-clouds);
 if(d.y>.01){vec2 p=d.xz/(d.y+.12)*1.6+time*.01;float n=nz(p)*.55+nz(p*2.3)*.28+(detail>1.?nz(p*5.1)*.17:.08);
   float m=smoothstep(.62-clouds*.42,.9-clouds*.3,n);c=mix(c,mix(fogc,vec3(1.),night>0.?0.:.35)*(1.-clouds*.25),m*clamp(d.y*9.,0.,1.));
   if(night>0.&&h(floor(d.xz/(d.y+.3)*260.))>.9975)c+=vec3(.8)*(1.-clouds);}
 vec2 az=normalize(d.xz);
 for(int k=0;k<2;k++){float fk=float(k);vec2 p=az*(3.+fk*4.)+fk*11.;
   float ridge=(k==0?.055:.022)+(nz(p)-.5)*(k==0?.085:.05)+(nz(p*3.7)-.5)*.022;
   if(d.y<ridge){vec3 hill=k==0?vec3(.34,.42,.52):vec3(.22,.34,.22);hill*=night>0.?.16:1.;hill*=.9+.2*nz(vec2(az.x*40.+az.y*23.,d.y*90.));
     c=mix(mix(hill,fogc,k==0?.55:.38),fogc,smoothstep(.0,-.03,d.y)+clouds*.35);}}
 c+=sunCol*vec3(.14,.1,.05)*pow(max(dot(az,normalize(sunDir.xz+1e-4)),0.),6.)*(1.-smoothstep(0.,.3,abs(d.y)))*(1.-night)*(1.-clouds);
 o=vec4(c,1.);}`);
const quadVS=`out vec2 q;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);q=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const blurP=prog(quadVS,`precision mediump float;
in vec2 q;out vec4 o;uniform sampler2D t;uniform vec2 d;uniform float thr;
void main(){vec3 c=vec3(0.);float w[5]=float[](.227,.195,.122,.054,.016);
 for(int i=-4;i<=4;i++){vec3 s=texture(t,q+d*float(i)).rgb;if(thr>0.)s=max(s-thr,0.)/(1.-thr);c+=s*w[abs(i)];}o=vec4(c,1.);}`);
const compP=prog(quadVS,`precision mediump float;
in vec2 q;out vec4 o;uniform sampler2D t,b;uniform float k,aa;uniform vec2 px;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 fxaa(){vec3 m=texture(t,q).rgb;if(aa<.5)return m;
 float nw=lum(texture(t,q+vec2(-.5,-.5)*px).rgb),ne=lum(texture(t,q+vec2(.5,-.5)*px).rgb),sw=lum(texture(t,q+vec2(-.5,.5)*px).rgb),se=lum(texture(t,q+vec2(.5,.5)*px).rgb),lm=lum(m);
 float lo=min(lm,min(min(nw,ne),min(sw,se))),hi=max(lm,max(max(nw,ne),max(sw,se)));if(hi-lo<max(.04,hi*.125))return m;
 vec2 dir=vec2((sw+se)-(nw+ne),(nw+sw)-(ne+se));float red=max((nw+ne+sw+se)*.03125,.0078);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+red),-8.,8.)*px;
 vec3 a=.5*(texture(t,q+dir*(-1./6.)).rgb+texture(t,q+dir*(1./6.)).rgb),bb=a*.5+.25*(texture(t,q-dir*.5).rgb+texture(t,q+dir*.5).rgb);
 float lb=lum(bb);return lb<lo||lb>hi?a:bb;}
void main(){vec3 c=fxaa()+texture(b,q).rgb*k;vec2 d=q-.5;c*=1.-dot(d,d)*.45;c=max(c,0.);vec3 l=pow(c,vec3(2.1))*1.15;l=clamp((l*(2.51*l+.03))/(l*(2.43*l+.59)+.14),0.,1.);c=pow(l,vec3(1./2.2));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.4);float y=dot(c,vec3(.3,.6,.1));c=mix(vec3(y),c,1.14);c*=mix(vec3(.93,.97,1.07),vec3(1.05,1.015,.95),smoothstep(.12,.75,y));o=vec4(c,1.);}`);
for(const p of[main3,skyP]){gl.useProgram(p.p);gl.uniform1i(p.u.tN,9);}
// مؤثرات: نقاط/خطوط شفافة (دخان، مطر، أضواء)
const fxP=prog(`layout(location=0) in vec3 p;layout(location=1) in vec4 c;layout(location=2) in float s;uniform mat4 VP;uniform float H;out vec4 col;
void main(){gl_Position=VP*vec4(p,1.);gl_PointSize=clamp(s*H/gl_Position.w,0.,400.);col=c;}`,
`precision mediump float;in vec4 col;out vec4 o;uniform float round_;void main(){float a=col.a;if(round_>0.){float r=length(gl_PointCoord-.5)*2.;a*=clamp(1.-r,0.,1.);a*=clamp(1.-r,0.,1.);}o=vec4(col.rgb,a);}`);

// ===== المجسمات =====
class Builder{constructor(){this.f=[];this.n=0;}
 v(p,c,m){this.f.push(p[0],p[1],p[2],c[0],c[1],c[2],m||0);this.n++;}
 tri(a,b,c,col,m){this.v(a,col,m);this.v(b,col,m);this.v(c,col,m);}
 quad(a,b,c,d,col,m){this.tri(a,b,c,col,m);this.tri(a,c,d,col,m);}
 box(cx,y,cz,hw,h,hd,col,m,ang,roof){const C=Math.cos(ang||0),S=Math.sin(ang||0),pt=(u,v,yy)=>[cx+u*C-v*S,yy,cz+u*S+v*C];
  const q=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]];for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];this.quad(pt(a[0],a[1],y),pt(b[0],b[1],y),pt(b[0],b[1],y+h),pt(a[0],a[1],y+h),col,m);}
  this.quad(pt(-hw,-hd,y+h),pt(hw,-hd,y+h),pt(hw,hd,y+h),pt(-hw,hd,y+h),roof||col,roof?0:m);}
 mesh(){const n=this.n,buf=new ArrayBuffer(n*16),F=new Float32Array(buf),U=new Uint8Array(buf);
  for(let i=0;i<n;i++){const s=i*7;F[i*4]=this.f[s];F[i*4+1]=this.f[s+1];F[i*4+2]=this.f[s+2];
   for(let k=0;k<3;k++)U[i*16+12+k]=Math.max(0,Math.min(255,this.f[s+3+k]*255));U[i*16+15]=this.f[s+6];}
  return upload(buf,n);}}
function upload(buf,n){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,16,12);
 gl.bindVertexArray(null);return{vao,n,b};}
function freeMesh(m){if(m){gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.b);if(m.nb)gl.deleteBuffer(m.nb);}}

// ===== مصفوفات =====
const I4=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
const T=(x,y,z)=>{const m=I4();m[12]=x;m[13]=y;m[14]=z;return m;};
const Sc=(x,y,z)=>{const m=I4();m[0]=x;m[5]=y;m[10]=z;return m;};
const Ry=a=>{const m=I4(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m;};
const Rx=a=>{const m=I4(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m;};
const Rz=a=>{const m=I4(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m;};
const chain=(...a)=>a.reduce(mul);
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 vnorm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function camera(eye,at,fov,asp,far,near){const z=vnorm(vsub(eye,at)),x=vnorm(vcross([0,1,0],z)),y=vcross(z,x);
 const V=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-vdot(x,eye),-vdot(y,eye),-vdot(z,eye),1]);
 const f=1/Math.tan(fov/2),n=near||.35,P=new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]);
 const t=Math.tan(fov/2);return{VP:mul(P,V),eye,fwd:[-z[0],-z[1],-z[2]],rgt:[x[0]*t*asp,x[1]*t*asp,x[2]*t*asp],up:[y[0]*t,y[1]*t,y[2]*t]};}
function ortho(c,dir,r){const z=vnorm(dir),x=vnorm(vcross([0,1,0],z)),y=vcross(z,x),eye=[c[0]+z[0]*120,c[1]+z[1]*120,c[2]+z[2]*120];
 const V=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-vdot(x,eye),-vdot(y,eye),-vdot(z,eye),1]);
 const P=new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/300,0,0,0,-1,1]);return mul(P,V);}

// ===== أهداف الرسم (ظل، توهج) =====
let RT=null,shadowRT=null;
function tex(w,h,depthFmt){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texStorage2D(gl.TEXTURE_2D,1,depthFmt?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;}
function fbo(t,att){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,att||gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f;}
function ensureTargets(w,h,q){
 const aa=save.set.aa!==false;if(RT&&RT.w===w&&RT.h===h&&RT.q===q&&RT.aa===aa)return;
 if(RT){[RT.ms,RT.f,RT.fa,RT.fb].forEach(f=>gl.deleteFramebuffer(f));[RT.t,RT.a,RT.b].forEach(t=>gl.deleteTexture(t));gl.deleteRenderbuffer(RT.cr);gl.deleteRenderbuffer(RT.dr);}
 const dr=gl.createRenderbuffer(),t=tex(w,h),a=tex(w>>2,h>>2),b=tex(w>>2,h>>2),f=fbo(t);
 gl.bindRenderbuffer(gl.RENDERBUFFER,dr);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dr);
 RT={w,h,q,aa,ms:f,cr:null,dr,t,a,b,f,fa:fbo(a),fb:fbo(b)};
 const n=q.shadow;if(!shadowRT||shadowRT.n!==(n||1)){if(shadowRT){gl.deleteTexture(shadowRT.t);gl.deleteFramebuffer(shadowRT.f);}
  const d=tex(n||1,n||1,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);shadowRT={n:n||1,t:d,f:fbo(d,gl.DEPTH_ATTACHMENT)};}
}
function postProcess(q){const W=RT.w,H=RT.h;
 gl.bindFramebuffer(gl.FRAMEBUFFER,RT.f);gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]); // العمق ما نحتاجوهش بعد الرسم
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);
 if(q.bloom){gl.useProgram(blurP.p);gl.uniform1i(blurP.u.t,0);gl.viewport(0,0,W>>2,H>>2);
  const pass=(src,dst,dx,dy,thr)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst);gl.bindTexture(gl.TEXTURE_2D,src);gl.uniform2f(blurP.u.d,dx,dy);gl.uniform1f(blurP.u.thr,thr);gl.drawArrays(gl.TRIANGLES,0,3);};
  for(let i=0;i<q.bloom;i++){pass(i?RT.b:RT.t,RT.fa,(4+i*3)/W,0,i?0:.94);pass(RT.a,RT.fb,0,(4+i*3)/H,0);}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(compP.p);
 gl.bindTexture(gl.TEXTURE_2D,RT.t);gl.uniform1i(compP.u.t,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,RT.b);gl.uniform1i(compP.u.b,1);
 gl.uniform1f(compP.u.k,q.bloom?(save.race.time===2?.45:.32):0);gl.uniform1f(compP.u.aa,RT.aa&&q.msaa?1:0);gl.uniform2f(compP.u.px,1/W,1/H);gl.drawArrays(gl.TRIANGLES,0,3);
 // نفصل النسيج: الإطار الجاي يرسم فيه
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
}

{const load=(unit,src)=>{const t=gl.createTexture(),im=new Image(),put=data=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.activeTexture(gl.TEXTURE0);};
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([200,205,205,255]));gl.activeTexture(gl.TEXTURE0);
  im.onload=()=>put(im);im.src=src;};load(3,FACADE.a);load(4,FACADE.g);}
