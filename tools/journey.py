import json,struct,sys,glob,numpy as np
exec(open('/tmp/top.py').read().split('out=[]')[0].replace('from PIL import Image,ImageDraw,ImageFont',''))
U='/mnt/user-data/uploads/'
# (ملف، إزاحة صورة المعاينة، نقاط المسار بإحداثيات المعاينة المصغرة)
R={'13':(0,"1300,182 1150,185 1000,183 800,185 600,187 450,197 300,205 150,196 20,181"),
'14':(283,"1312,1040 1180,1090 1050,1135 950,1165 850,1178 700,1189 620,1191 560,1180 500,1155 455,1110 425,1060 418,1000 425,950 400,905 362,885"),
'17':(1498,"1310,1599 1240,1590 1180,1575 1130,1533 1075,1528 1030,1575 980,1592 930,1600 880,1630 800,1618 720,1612 680,1642 620,1682 540,1695 480,1668 410,1690 380,1660 340,1620 300,1614 250,1640 150,1655 10,1640"),
'algeria':(2143,"1310,2250 1250,2300 1180,2340 1110,2365 1040,2400 960,2435 880,2460 800,2485 720,2500 640,2505 570,2490 510,2470 480,2440"),
'19':(1748,"1312,1984 1240,1920 1180,1905 1100,1850 1000,1835 900,1824 800,1792 760,1778 700,1786 640,1830 590,1846 500,1858 430,1870 250,1862 10,1862")}
def comps(T):
    V=np.round(T.reshape(-1,3),2);u,inv=np.unique(V,axis=0,return_inverse=True);inv=inv.reshape(-1,3);p=np.arange(len(u))
    def f(a):
        while p[a]!=a:p[a]=p[p[a]];a=p[a]
        return a
    for a,b,c in inv:
        r=f(a);p[f(b)]=r;p[f(c)]=r
    g={}
    for i in range(len(u)):g.setdefault(f(i),[]).append(i)
    return [u[v] for v in g.values() if len(v)>=4]
def rect(P2):
    c=P2.mean(0);w,v=np.linalg.eigh(np.cov((P2-c).T));a=v[:,1];best=None
    for th in np.arctan2(a[1],a[0])+np.linspace(-.8,.8,33):
        ax=np.array([np.cos(th),np.sin(th)]);ay=np.array([-ax[1],ax[0]]);x=(P2-c)@ax;y=(P2-c)@ay;A=np.ptp(x)*np.ptp(y)
        if best is None or A<best[0]:best=(A,c+ax*(x.max()+x.min())/2+ay*(y.max()+y.min())/2,np.ptp(x)/2,np.ptp(y)/2,th)
    return best[1:]
legs={};S=None
for name,(oy,pts) in R.items():
    f=glob.glob(U+'*-'+name+'.glb')[0];M=list(load(f));A=np.concatenate([t.reshape(-1,3) for _,t in M]);lo=A.min(0);k=1400/(A.max(0)-lo)[0]
    W=np.array([[float(v) for v in p.split(',')] for p in pts.split()]);W=W*1.063;W[:,1]-=oy*1.063;W=W/k+lo[[0,2]]
    B=[]
    for n,T in M:
        if n=='Buildings':
            for c in comps(T):
                cen,hx,hz,th=rect(c[:,[0,2]]);B.append((cen,hx,hz,th,np.ptp(c[:,1])))
    if S is None:
        S=float(10/np.median([2*min(b[1],b[2]) for b in B]));S=min(S,6.0)
    # مسار ناعم بخطوة 4 م
    X=W*S;D=[X[0]]
    Q=np.vstack([2*X[0]-X[1],X,2*X[-1]-X[-2]])
    for i in range(1,len(Q)-2):
        p0,p1,p2,p3=Q[i-1:i+3]
        for t in np.linspace(0,1,60)[1:]:
            D.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    D=np.array(D);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(D,axis=0),axis=1))];s=np.arange(0,l[-1],4)
    Pm=np.c_[np.interp(s,l,D[:,0]),np.interp(s,l,D[:,1])]
    t=np.diff(Pm,axis=0)
    # إطار اللعبة: x = الجنوب ، z = الغرب
    psi=np.unwrap(np.arctan2(t[:,1],-t[:,0]))
    psi=np.convolve(np.pad(psi,15,mode='edge'),np.ones(31)/31,'valid')
    T2=np.diff(Pm,axis=0);T2/=np.linalg.norm(T2,axis=1)[:,None]
    def sl(q):
        d=((Pm[:-1]-q)**2).sum(1);i=int(d.argmin());tx,ty=T2[i];dx,dy=q-Pm[i]
        along=dx*tx+dy*ty;side=dy*tx-dx*ty   # يمين السائق موجب
        return i*4+along,side
    bl=[]
    for cen,hx,hz,th,h in B:
        ss,lat=sl(cen*S)
        if not(30<abs(lat)<230 and 0<ss<len(psi)*4) or min(hx,hz)*S<2.5:continue
        i=min(len(psi)-1,int(ss/4));ta=np.arctan2(T2[i][1],T2[i][0])
        ang=((th-ta+1.5708)%3.14159)-1.5708
        bl.append([int(ss),int(lat),round(float(min(hx*S,40)),1),round(float(min(hz*S,40)),1),round(float(ang),2),int(max(5,min(34,h*S*1.3)))])
    tr=[];rd=[]
    for n,T in M:
        if n=='Trees':
            for c in comps(T):
                ss,lat=sl(c[:,[0,2]].mean(0)*S)
                if 28<abs(lat)<200:tr.append([int(ss),int(lat)])
        if n=='Roads':
            nz=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,1];top=T[np.abs(nz)>0]
            top=top[top[:,:,1].mean(1)>=np.percentile(top[:,:,1].mean(1),50)]
            for tri in top:
                q=[sl(v*S) for v in tri[:,[0,2]]]
                la=[x[1] for x in q];ss=[x[0] for x in q]
                if min(abs(x) for x in la)>27 and max(abs(x) for x in la)<170 and max(ss)-min(ss)<60 and max(la)-min(la)<60 and la[0]*la[1]>0:
                    ar=abs((ss[1]-ss[0])*(la[2]-la[0])-(ss[2]-ss[0])*(la[1]-la[0]))/2
                    if ar>6:rd.append((ar,[int(v) for a,b in q for v in(a,b)]))
    rd=[r for _,r in sorted(rd,key=lambda r:-r[0])[:2500]]
    if len(tr)>500:tr=tr[::len(tr)//500+1]
    # خط الساحل: البحر على يمين السائق
    n=len(psi)*4//100+1;co=[90]*n
    for b in bl:
        if b[1]>0:
            j=min(n-1,b[0]//100);co[j]=max(co[j],b[1]+35)
    co=[int(np.mean(co[max(0,i-2):i+3])) for i in range(n)]
    rd=[]
    legs[name]={'psi':[round(float(v-psi[0]),3) for v in psi],'b':bl,'t':tr,'r':rd,'coast':co}
    print(name,'S',round(S,2),'len',len(psi)*4,'b',len(bl),'t',len(tr),'r',len(rd),'turn',round(float(psi[-1]-psi[0]),2))
open('/home/claude/full/www/journey_data.js','w').write('const JDATA='+json.dumps(legs,separators=(',',':'))+';\n')
