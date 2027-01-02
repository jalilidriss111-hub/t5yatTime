# إيبيزا، كولراي، ليون + موديل الدوبلو الجديد. المدخل: GLB بعد tools/dedraco.py في /tmp/nc4
import json,struct,sys,re,numpy as np
sys.path.insert(0,'/home/claude/full/tools');import conv
# العدسات الشفافة الخلفية تغطي الأضواء الحمراء: نحذفها
_load=conv.load
def load_(p):
    P,T,C,G=_load(p);z=P[T].mean(1)[:,2];u=P[np.unique(T)][:,2]
    k=~((G==1)&(C.mean(1)>.35)&(z<(u.min()+u.max())/2));return P,T[k],C[k],G[k]
conv.load=load_
w='web/';J=lambda o:json.dumps(o,separators=(',',':'))
def nodes(path):
    b=open(path,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bin_=b[28+n:];out={}
    def acc(i):
        v=j['bufferViews'][j['accessors'][i]['bufferView']];return np.frombuffer(bin_,np.float32,j['accessors'][i]['count']*3,v['byteOffset']).reshape(-1,3)
    def walk(i,M):
        nd=j['nodes'][i]
        if 'matrix' in nd:L=np.array(nd['matrix'],float).reshape(4,4).T
        else:
            x,y,z,q=nd.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*q),2*(x*z+y*q)],[2*(x*y+z*q),1-2*(x*x+z*z),2*(y*z-x*q)],[2*(x*z-y*q),2*(y*z+x*q),1-2*(x*x+y*y)]])
            L=np.eye(4);L[:3,:3]=R*np.array(nd.get('scale',[1,1,1]));L[:3,3]=nd.get('translation',[0,0,0])
        T=M@L
        if 'mesh' in nd:out[nd['name']]=np.vstack([acc(p['attributes']['POSITION'])@T[:3,:3].T+T[:3,3] for p in j['meshes'][nd['mesh']]['primitives']])
        for c in nd.get('children',[]):walk(c,T)
    for r in j['scenes'][0]['nodes']:walk(r,np.eye(4))
    return out
def hull(p):
    p=sorted(set(map(tuple,np.round(p,3))))
    cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    def half(q):
        h=[]
        for x in q:
            while len(h)>1 and cr(h[-2],h[-1],x)<=0:h.pop()
            h.append(x)
        return h[:-1]
    h=half(p)+half(p[::-1])
    while len(h)>10:
        i=min(range(len(h)),key=lambda i:abs(cr(h[i-1],h[i],h[(i+1)%len(h)])));h.pop(i)
    return [[round(float(a),3),round(float(b),3)] for a,b in h]
r3=lambda v:round(float(v),3)
LEN={'ibiza':4.06,'coolray':4.33,'leon':4.28,'doblo':4.40};R={};LAMP={};SIG={}
s=open(w+'models_lo.js').read().rstrip().rstrip(';');lo=json.loads(s[s.index('=')+1:])
for i,L in LEN.items():
    p=f'/tmp/nc4/{i}.glb';out=conv.prep(p,L,False,targets=(34000,6000))
    open(w+f'm/{i}.js','w').write('MODELS.%s=%s;\n'%(i,J(conv.pack(*out[0]))));lo[i]=conv.pack(*out[1])
    P,T,C,G=conv.load(p);u=P[np.unique(T)];a=u.min(0);b=u.max(0);sc=L/(b[2]-a[2]);off=np.array([(a[0]+b[0])/2,a[1],(a[2]+b[2])/2])
    N={k:(v-off)*sc for k,v in nodes(p).items()}
    R[i]=r3(np.ptp(N['wheel_FL'][:,1])/2)
    def side(v,front):
        v=v[(v[:,0]>.33)&((v[:,2]>0) if front else (v[:,2]<0))];return v[:,:2]
    h=side(N['headlights'],True);t=side(N['brake_lights'],False)
    if i!='doblo':t=t[(t[:,1]>{'ibiza':.75,'leon':.75,'coolray':.88}[i])&(t[:,1]<1.25)&(t[:,0]>.4)]
    box=lambda q:[r3((q.min(0)[0]+q.max(0)[0])/2),r3((q.min(0)[1]+q.max(0)[1])/2),r3(np.ptp(q[:,0])),r3(np.ptp(q[:,1]))]
    hx,hy,hw,hh=box(h);tx,ty,tw,th=box(t)
    LAMP[i]=dict(h=[hx,hy,hw,hh],t=[tx,ty,tw,th],pf=r3(N['plate_front'][:,1].mean()),pr=r3(N['plate_rear'][:,1].mean()))
    rd=min(hh*.28,.045)
    if th>tw:l=[[[tx,r3(ty-th*.4)],[tx,r3(ty+th*.4)]]]
    else:l=[[[r3(tx-tw*.38),r3(ty+k*th)],[r3(tx+tw*.38),r3(ty+k*th)]] for k in(.15,-.15)]
    fog=[.62,.34,.11,.07,'r']
    if 'headlight_fog' in N:
        f=np.abs(N['headlight_fog']*[1,1,1]);fog=[r3(f[:,0].mean()),r3(f[:,1].mean()),.09,.06,'r']
    SIG[i]=dict(halo=1 if i=='doblo' else 0,h=hull(h),d=[] if i=='doblo' else [[[r3(hx-hw*.35),r3(hy-hh*.12)],[r3(hx+hw*.35),r3(hy+hh*.12)]]],
        p=[[r3(hx-hw*.12),hy,r3(rd)],[r3(hx+hw*.18),r3(hy+hh*.06),r3(rd*.75)]],t=hull(t),l=l,f=fog)
open(w+'models_lo.js','w').write('const MODELS_LO='+J(lo)+';')
def edit(f,fn):
    t=open(w+f).read();n=fn(t);assert n!=t,f;open(w+f,'w').write(n)
def before(f,a,x):edit(f,lambda t:t.replace(a,x+a,1))
def after(f,a,x):edit(f,lambda t:t.replace(a,a+x,1))
def car(i,name,hp,kg,vmax,z,grip,stab,turn,brake,price,tag,cyl,pitch,extra=''):
    return f"{{id:'{i}',name:'{name}',hp:{hp},kg:{kg},vmax:{vmax},z100:{z},drive:'F',grip:{grip},stab:{stab},turn:{turn},brake:{brake},price:{price},tag:'{tag}',R:{R[i]},cyl:{cyl},pitch:{pitch}{extra}}},\n"
before('data.js',"{id:'logan',",car('ibiza','SEAT Ibiza FR 1.5 TSI',150,1181,216,8.0,.99,.74,7.9,.98,62000,'خفيفة ورشيقة في المدينة',4,.9)+
 car('leon','SEAT Leon FR 2.0 TDI',150,1316,215,8.3,1.05,.88,7.6,1.04,105000,'رياضية، مقود دقيق وثابتة في الأوتوروت',4,.76)+
 car('coolray','Geely Coolray 1.5 TD',177,1350,200,7.6,.98,.70,6.8,1.0,130000,'SUV تيربو، انطلاقة قوية',4,.88))
t=open(w+'data.js').read();t=re.sub(r"(\{id:'doblo'[^}]*?R:)[\d.]+",lambda m:m[1]+str(R['doblo']),t);open(w+'data.js','w').write(t)
def entry(i,o):return f" {i}:{J(o).replace(chr(34),chr(39))},\n"
def put(f,head,i,o):
    t=open(w+f).read()
    if re.search(rf"^ {i}:\{{",t,re.M):
        t=re.sub(rf"^ {i}:\{{.*\}}(,|\}};)\n",lambda m:entry(i,o).rstrip(',\n')+m[1]+'\n',t,count=1,flags=re.M);open(w+f,'w').write(t)
    else:after(f,head,entry(i,o))
for i in LEN:put('data.js',"const LAMPS={\n",i,LAMP[i]);put('lamps.js',"const SIG={\n",i,SIG[i])
after('cars3d.js',"const LEDS={",'ibiza:1,leon:1,coolray:1,')
after('cars3d.js',"const YEARS={",'ibiza:19,leon:17,coolray:24,')
before('physics.js'," polo:  {",''.join(f" {i}: {{lock:{a},turn:{b},lat:{c},v0:{d},assist:{e},lean:{f}}},\n" for i,(a,b,c,d,e,f) in
 {'ibiza':(.58,7.6,1.28,28,.90,.9),'leon':(.57,7.8,1.42,31,.90,.7),'coolray':(.54,6.6,1.25,28,.82,1.2)}.items()))
after('gameplay.js',"const PRICE={",'ibiza:600000,leon:1100000,coolray:1400000,')
print(R,LAMP)
