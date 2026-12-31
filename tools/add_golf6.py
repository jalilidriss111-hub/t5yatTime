# Golf 6 GTD: موديل خارجي (hi/lo) + داخلية من موديل Sketchfab، وتابلت RCD510 في وسط الطبلون
# الاستعمال: python3 tools/add_golf6.py <golf6/scene.gltf> <golf_v_rcd510.glb>
import sys,os,re,json,base64,heapq,numpy as np
from scipy.spatial import ConvexHull
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));w=root+'/web/'
src=open(root+'/tools/glbload.py').read()
ns={}
exec(src.split('def up(s)')[0].split('here=')[0],ns)
body='def load'+src.split('def load',1)[1].split('def simp')[0]
# الزجاج يبقى (بلون خاص تعرفه اللعبة)، والمواد الشفافة الأخرى تُحذف
line=next(l for l in body.split('\n') if "alphaMode" in l)
body=body.replace(line,"                if (m.get('alphaMode')=='BLEND' and f[3]<.9) and 'glass' not in mn:continue")
exec(body,ns);load=ns['load']
exec('def pack'+src.split('def pack',1)[1],{'np':np,'base64':base64},ns)
pack=ns['pack']

def simp(V,T,C,target):
    """تبسيط QEM (طي الأضلاع) لكل جزء على حدة"""
    q=np.round(V/.0006).astype(np.int64);_,first,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);V=V[first].copy();T=inv.ravel()[T]
    ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]);T=T[ok];C=C[ok]
    _,u=np.unique(np.sort(T,1),axis=0,return_index=True);T=T[u];C=C[u]
    n=len(T)
    if n<=target:return V,T,C
    Q=np.zeros((len(V),4,4));a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]];nr=np.cross(b-a,c-a);ar=np.linalg.norm(nr,axis=1);nn=nr/np.maximum(ar,1e-12)[:,None]
    pl=np.concatenate([nn,-(nn*a).sum(1)[:,None]],1);K=pl[:,:,None]*pl[:,None,:]*ar[:,None,None]
    for k in range(3):np.add.at(Q,T[:,k],K)
    E={}
    for f,t in enumerate(T.tolist()):
        for i in range(3):E.setdefault((min(t[i],t[(i+1)%3]),max(t[i],t[(i+1)%3])),[]).append(f)
    for(i,j),fs in E.items():
        if len(fs)==1:
            d=V[j]-V[i];m=np.cross(d,nn[fs[0]]);l=np.linalg.norm(m)
            if l<1e-12:continue
            m/=l;p=np.append(m,-m@V[i]);k=np.outer(p,p)*(d@d)*8;Q[i]+=k;Q[j]+=k
    P=V.tolist();F=T.tolist();alive=[True]*len(F);adj=[set() for _ in P]
    for f,t in enumerate(F):
        for v in t:adj[v].add(f)
    ver=[0]*len(P);heap=[]
    def push(i,j):
        S=Q[i]+Q[j];best=None
        for p in (V[i],V[j],(V[i]+V[j])/2):
            h=np.array([p[0],p[1],p[2],1.]);e=h@S@h
            if best is None or e<best[0]:best=(e,p)
        heapq.heappush(heap,(float(best[0]),i,j,ver[i],ver[j],best[1].tolist()))
    for i,j in E:push(i,j)
    def normal(p0,p1,p2):
        ux,uy,uz=p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2];vx,vy,vz=p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]
        return(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)
    while n>target and heap:
        e,i,j,vi,vj,p=heapq.heappop(heap)
        if ver[i]!=vi or ver[j]!=vj:continue
        flip=False
        for v,o in((i,j),(j,i)):
            for f in adj[v]:
                t=F[f]
                if o in t:continue
                a0=normal(*[P[x] for x in t]);a1=normal(*[p if x==v else P[x] for x in t])
                if a0[0]*a1[0]+a0[1]*a1[1]+a0[2]*a1[2]<0:flip=True;break
            if flip:break
        if flip:continue
        for f in list(adj[j]):
            t=F[f]
            if i in t:
                alive[f]=False;n-=1
                for v in t:adj[v].discard(f)
            else:
                t[t.index(j)]=i;adj[i].add(f)
        adj[j]=set();P[i]=p;V[i]=p;Q[i]+=Q[j];ver[i]+=1;ver[j]+=1
        for v in {x for f in adj[i] for x in F[f]}-{i}:push(i,v)
    keep=np.array(alive);return V,np.array(F)[keep],C[keep]

def reduce(parts,target):
    """parts: [(V,T,C,weight)]"""
    total=sum(len(t)*wt for _,t,_,wt in parts);out=[];o=0
    for V,T,C,wt in parts:
        goal=max(min(len(T),12),int(len(T)*wt*min(1,target/total)))
        V,T,C=simp(V,T,C,goal);u,inv=np.unique(T,return_inverse=True);out.append((V[u],inv.reshape(-1,3)+o,C));o+=len(u)
    return tuple(np.vstack([x[k] for x in out]) for k in range(3))

P,T,C,G,N=load(sys.argv[1])
# أرقام القطع أدناه محسوبة بدون قطع الزجاج
keepG=[k for k,n in enumerate(N) if 'glass' not in re.split('-material ',n)[-1]]
num={k:i for i,k in enumerate(keepG)};PART={i:k for k,i in num.items()}
P=P.copy();P[:,2]-=.055   # توسيط الطول
def part(i):
    t=T[G==PART[i]];u,inv=np.unique(t,return_inverse=True);return P[u],inv.reshape(-1,3)
def mat(i):return re.split('-material ',N[PART[i]])[-1].split()[-1]
def colour(k,V):
    m=mat(k);rear=V[:,2].mean()<0;rim=k in(6,8,10,12)
    if m=='glass' or 'glass' in m:return(25,33,49)
    if rim:return(170,174,180)
    table={'vgolf6_paint':(176,18,24),'vgolf6_taillight':(150,10,12),'vgolf6_chmsl':(130,8,10),'vgolf6_reverselight':(205,208,212),
     'vgolf6_signal_L':(215,140,40),'vgolf6_signal_R':(215,140,40),'vgolf6_lowbeam':(215,222,232),'vgolf6_highbeam':(205,212,222),
     'vgolf6_drl_signal_L':(225,230,238),'vgolf6_drl_signal_R':(225,230,238),'viilights':(120,20,20) if rear else (170,178,190),
     'silver_satin_headlights':(190,194,200),'vivace_logo':(200,203,208),'mirror':(120,135,150),'Gar_p1b':(14,14,16),
     'etk800':(18,18,20),'vivace':(30,30,33),'vivace_mechanical':(34,34,37),'vgolf6_intr_tex':(24,24,27),'vgolf6_intr_tex2':(38,38,42)}
    return table.get(m,(40,40,44))

# ===== الخارج =====
def exterior(target):
    parts=[]
    for g in range(len(N)):
        if g not in num:
            t=T[G==g];u,inv=np.unique(t,return_inverse=True);parts.append((P[u],inv.reshape(-1,3),np.tile(np.array((25,33,49))/255,(len(t),1)),1.2))
    for k in range(len(PART)):
        V,t=part(k);m=mat(k);lo,hi=V.min(0),V.max(0)
        if hi[1]>2 or lo[2]<-4 or (hi-lo).max()<.11 and abs(V[:,0].mean())<.12 and hi[1]<.1:continue   # قطع ضائعة
        if m in('vivace_engine','vgolf6_seats','vivace_gps_screen','vivace_interior','vgolf6_int_a_tex','vgolf6_int_a_tex_b'):continue
        if m=='vgolf6_intr_tex2':continue
        if m=='vivace_mechanical' and hi[1]<.9 and np.abs(V[:,0]).max()<.62:continue
        if m=='vgolf6_intr_tex' and k not in(6,8,10,12) and lo[2]>-1.5 and hi[2]<1.3:continue
        wt={'vgolf6_paint':1.7,'glass':1.2,'etk800':.55,'vivace_mechanical':.2,'vivace':.3,'Gar_p1b':.5}.get(m,1)
        if k in(6,8,10,12):wt=.6
        if k==211:wt=.3
        parts.append((V,t,np.tile(np.array(colour(k,V))/255,(len(t),1)),wt))
    return reduce(parts,target)

# ===== الداخلية =====
WHEEL=(139,140);SKIP=set([32,35,99,106,60,111,112]+list(range(213,221)))|set(WHEEL)
def inside():
    parts=[]
    for k in range(len(PART)):
        if k in SKIP:continue
        V,t=part(k);m=mat(k);lo,hi=V.min(0),V.max(0);c=None;wt=1
        if m in('vgolf6_intr_tex2','vgolf6_seats'):c=(46,46,51) if m=='vgolf6_intr_tex2' else (34,34,39);wt=.8
        elif m=='vgolf6_intr_tex' and hi[1]>.3 and lo[2]>-1.5 and hi[2]<1.3 and k not in(6,8,10,12):c=(36,36,40);wt=1.2
        elif m=='vgolf6_int_a_tex':c=(150,154,162)
        elif k in(14,36,41,47,223):c=(58,58,63);wt=.7          # أعمدة وإطارات الأبواب من الداخل
        elif k==92:c=(176,18,24);wt=.6                            # الكابو من الزجاج الأمامي
        elif k==17:c=(20,20,22)
        elif k in(37,42):c=(176,18,24)
        else:continue
        col=np.tile(np.array(c)/255,(len(t),1))
        cen=V[t].mean(1)
        if k in(14,36,41,47,223):
            keep=cen[:,1]>.85;t=t[keep];col=col[keep]
        parts.append((V,t,col,wt))
    return reduce(parts,30000)

# ===== تابلت RCD510 =====
def radio():
    P2,T2,C2,G2,N2=load(sys.argv[2])
    s=.0282;at=np.array([0,.852,.522])
    scr=P2[T2[G2==[i for i,n in enumerate(N2) if 'ekran' in n and 'Plane.009' in n][0]]].reshape(-1,3)
    c=(scr.min(0)+scr.max(0))/2;parts=[]
    for k,n in enumerate(N2):
        t=T2[G2==k];u,inv=np.unique(t,return_inverse=True);V=P2[u];t=inv.reshape(-1,3)
        if 'Plane.009' in n and 'ekran' in n or 'Plane.017' in n or V[:,1].min()<-2.95 or np.abs(V[:,0]).max()>6:continue
        col=C2[G2==k].copy()
        m=n.split()[-1]
        col[:]=np.array({'chrom':(185,190,198),'plastik':(30,30,33),'guma':(16,16,18),'pokretla':(48,48,54),'obudowa':(26,26,30),'welur':(20,20,22),'przyciski':(120,124,132)}.get(m,(70,74,82)))/255
        V=(V-c)*s*np.array([-1,1,-1])+at
        parts.append((V,t,col,1))
    hw,hh=(scr.max(0)-scr.min(0))[:2]*s/2
    return reduce(parts,9000),(at[0],at[1],at[2]-.004,hw,hh)

def rect(x,y,z,hw,hh):
    a,b,c,d=[x+hw,y-hh,z],[x-hw,y-hh,z],[x-hw,y+hh,z],[x+hw,y+hh,z]
    return [round(float(v),4) for p in (a,b,c,a,c,d) for v in p]

def build_car():
    hi=pack(*exterior(36000));lo=pack(*exterior(6500))
    open(w+'m/golf6.js','w').write('MODELS.golf6='+json.dumps(hi,separators=(',',':'))+';\n')
    s=open(w+'models_lo.js').read();head=s.rstrip().rstrip(';')
    d=json.loads(head[head.index('=')+1:]);assert 'golf6' not in d or True
    if 'golf6' in d:
        d['golf6']=lo;open(w+'models_lo.js','w').write('const MODELS_LO='+json.dumps(d,separators=(',',':'))+';')
    else:   # إلحاق فقط، الباقي يبقى كما هو
        assert head.endswith('}')
        open(w+'models_lo.js','w').write(head[:-1]+',"golf6":'+json.dumps(lo,separators=(',',':'))+'};')

def build_interior():
    body=inside();(rv,rt,rc),scr=radio()
    V=np.vstack([body[0],rv]);t=np.vstack([body[1],rt+len(body[0])]);c=np.vstack([body[2],rc])
    wv=[];wt=[];o=0
    V0,t0=part(WHEEL[0]);
    pts=V0-V0.mean(0);ax=np.linalg.svd(pts,full_matrices=False)[2][2]
    if ax[2]>0:ax=-ax
    wc=(V0.max(0)+V0.min(0))/2
    d=V0-wc;rad=np.linalg.norm(d-np.outer(d@ax,ax),axis=1);wr=float(np.percentile(rad,98))-.012
    V1,t1=part(WHEEL[0]);V1,t1,c1=simp(V1,t1,np.tile(np.array((28,28,32))/255,(len(t1),1)),1800)
    mir=[];glass=[]
    for k in(17,37,42):
        V2,_=part(k);h=ConvexHull(V2[:,:2]);pl=V2[h.vertices][:,:2];mn,mx=pl.min(0),pl.max(0);z=float(V2[:,2].min())-.004
        cen=pl.mean(0);pl=cen+(pl-cen)*.9
        mir.append(rect((mn[0]+mx[0])/2,(mn[1]+mx[1])/2,z,(mx[0]-mn[0])/2,(mx[1]-mn[1])/2))
        glass.append([[round(float(x),3),round(float(y),3),round(z,3)] for x,y in pl])
    o={'body':pack(V,t,c),'wheel':pack(V1,t1,c1),'wc':[round(float(x),4) for x in wc],'wa':[round(float(x),4) for x in ax],'wr':round(wr,4),
       'gear':[0,.58,.2],'scr':[rect(float(wc[0]),.89,.655,.105,.042),rect(*scr)],'mir':mir,'eye':[round(float(wc[0]),3),1.21,-.06],'door':.66,'frame':1}
    open(w+'m/in_golf6.js','w').write('INTERIORS.golf6='+json.dumps(o,separators=(',',':'))+';\n')
    print('GLASS golf6:'+json.dumps(glass,separators=(',',':')))
    print({k:o[k] for k in('wc','wa','wr')},'screen',scr,'tris',len(t))

build_car();build_interior()
