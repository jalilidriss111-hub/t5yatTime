# يولد web/side_data.js: شغّل side_decode.mjs ثم هذا الملف (المسارات داخل السكريبت)
import numpy as np,heapq,json,base64
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree
exec(open('tools/side_roads.py').read())
def dijkstra(a,dist,s,t):
    h,w=a.shape;cost=1+4/(dist+.5)
    def snap(p):
        ys,xs=np.nonzero(a);k=np.argmin((xs-p[0])**2+(ys-p[1])**2);return int(xs[k]),int(ys[k])
    s,t=snap(s),snap(t);D={s:0};prev={};Q=[(0,s)]
    while Q:
        d,u=heapq.heappop(Q)
        if u==t: break
        if d>D[u]: continue
        x,y=u
        for dx,dy,l in((1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.414),(1,-1,1.414),(-1,1,1.414),(-1,-1,1.414)):
            X,Y=x+dx,y+dy
            if 0<=X<w and 0<=Y<h and a[Y,X]:
                nd=d+l*cost[Y,X]
                if nd<D.get((X,Y),1e18): D[X,Y]=nd;prev[X,Y]=u;heapq.heappush(Q,(nd,(X,Y)))
    p=[t]
    while p[-1]!=s: p.append(prev[p[-1]])
    return p[::-1]
def resample(P,step=4.0):
    P=np.array(P,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,L[-1],step)
    return np.stack([np.interp(s,L,P[:,0]),np.interp(s,L,P[:,1])],1)
def smooth(P,sig,minR=28):
    P=resample(P);P=ndimage.gaussian_filter1d(P,sig,axis=0,mode='nearest')
    for it in range(400):
        h=np.unwrap(np.arctan2(*np.diff(P,axis=0).T));bad=np.where(np.abs(np.diff(h))>4/minR)[0]+1
        if not len(bad): break
        m=np.zeros(len(P),bool)
        for b in bad: m[max(1,b-4):b+5]=True
        Q=ndimage.uniform_filter1d(P,7,axis=0,mode='nearest');P[m]=Q[m]
        if it%20==19: P=resample(P)
    return resample(P)
def heightfield(m,vex):
    V,_=load(m,'Terrain');T=cKDTree(V[:,[0,2]]);uv=np.fromfile(f'/tmp/maps/{m}_uv.bin','f4').reshape(-1,2)
    tex=ndimage.gaussian_filter(np.array(Image.open(f'/tmp/maps/{m}_tex.png').convert('RGB'),float),(1.2,1.2,0))
    H,W=tex.shape[:2]
    def f(q):
        d,i=T.query(q,4);w=1/(d+1)**2;w/=w.sum(1,keepdims=True)
        alt=(V[i,1]*w).sum(1)/vex;u=(uv[i]*w[...,None]).sum(1)
        col=tex[np.clip((u[:,1]*H).astype(int),0,H-1),np.clip((u[:,0]*W).astype(int),0,W-1)]/255
        return alt,col
    return f
LEGS=[('beni',2.0,3,[(452,205),(590,186),(712,196),(787,268),(757,402),(862,401),(985,420),(976,486),(955,640)]),
      ('chrea',1.0,6,[(578,905),(422,812),(432,700),(493,642),(405,643),(372,540),(365,450),(400,372),(520,322),(640,310),(752,255)])]
parts=[];
for m,vex,sig,W_ in LEGS:
    a,x0,z0=mask(m);dist=ndimage.distance_transform_edt(a);pts=[]
    for u,v in zip(W_,W_[1:]):
        seg=dijkstra(a,dist,(u[0]*3,u[1]*3),(v[0]*3,v[1]*3));pts+=seg[1:]
    # remove out-and-back spurs at waypoints
    out=[];seen={}
    for p in pts:
        if p in seen:
            for q in out[seen[p]+1:]: seen.pop(q,None)
            del out[seen[p]+1:]
        else: seen[p]=len(out);out.append(p)
    P=smooth(np.array(out)*R+[x0,z0],sig)
    parts.append((m,vex,P));print(m,len(P)*4/1000,'km')
# place legs one after another: heading continuity
def rot(a): return np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])
world=[];xf=[];end=np.zeros(2);head=np.pi/2  # game forward = +z
y_end=None
for li,(m,vex,P) in enumerate(parts):
    d=P[6]-P[0];A=rot(head-np.arctan2(d[1],d[0]))
    Q=(P-P[0])@A.T
    # mirror-free transform map->world (map x,z with z down on image matches game x=-lateral)
    off=end.copy()
    if li:  # connector: turn from previous heading
        off=end+np.array([np.cos(head),np.sin(head)])*4
    Q=Q+off
    xf.append((A,P[0],off));world.append(Q)
    d=Q[-1]-Q[-7];head=np.arctan2(d[1],d[0]);end=Q[-1]
P=np.vstack(world);leg=np.concatenate([np.full(len(q),i) for i,q in enumerate(world)])
hf=[heightfield(m,v) for m,v,_ in parts]
alt=[]
for i,(A,p0,off) in enumerate(xf):
    src=(world[i]-off)@A+p0;alt.append(hf[i](src)[0])
alt[0]=ndimage.gaussian_filter1d(alt[0],40,mode='nearest');alt[1]=ndimage.gaussian_filter1d(alt[1],30,mode='nearest')
alt[0]+= 0
jump=alt[0][-1]-alt[1][0]
base=alt[0][0]
Y=np.concatenate([alt[0],alt[1]+jump])-base
Y=ndimage.gaussian_filter1d(Y,20,mode='nearest')
for i in range(1,len(Y)): Y[i]=min(max(Y[i],Y[i-1]-.32),Y[i-1]+.32)   # max 8%
# ground grid
CELL=20;REACH=340
keys=set()
for p in P[::5]:
    cx,cz=np.round(p/CELL).astype(int);r=REACH//CELL
    for i in range(-r,r+1):
        for j in range(-r,r+1):
            if i*i+j*j<=r*r: keys.add((cx+i,cz+j))
K=np.array(sorted(keys));XY=K*CELL;tree=cKDTree(P)
d,i=tree.query(XY);gy=np.zeros(len(K));col=np.zeros((len(K),3));real=np.zeros(len(K))
for li,(A,p0,off) in enumerate(xf):
    s=leg[i]==li;src=(XY[s]-off)@A+p0;h,c=hf[li](src)
    rel=h-base+(jump if li else 0);gy[s]=rel;col[s]=c;real[s]=h
# relief relative to route: keep road on top, blend to map terrain
k=np.clip((d-34)/110,0,1);k=k*k*(3-2*k)
gy=Y[i]-.8+(gy-Y[i])*k
for n,nb in enumerate(tree.query_ball_point(XY,34)):
    if nb: gy[n]=min(gy[n],Y[nb].min()-.8)
realY=gy+base-np.where(leg[i]==1,jump,0)
col=np.clip(col*1.25+.02,0,1)
snow=np.clip((realY-850)/300,0,1)[:,None]*(leg[i]==1)[:,None]
col=col*(1-snow*.93)+np.array([.93,.95,.99])*snow*.93
# buildings from map meshes
B=[]
for li,(m,vex,_) in enumerate(parts):
    V,I=load(m,'Buildings');u,inv=np.unique(np.round(V,0),axis=0,return_inverse=True);J=inv.ravel()[I]
    from scipy.sparse import coo_matrix,csgraph
    g=coo_matrix((np.ones(len(J)*2),(np.r_[J[:,0],J[:,0]],np.r_[J[:,1],J[:,2]])),(len(u),len(u)))
    _,lab=csgraph.connected_components(g,directed=False);o=np.argsort(lab);cuts=np.flatnonzero(np.diff(lab[o]))+1
    A,p0,off=xf[li];per={}
    for ids in np.split(o,cuts):
        v=u[ids];xz=(v[:,[0,2]]-p0)@A.T+off;c=xz.mean(0);dd,ii=tree.query(c)
        if leg[ii]!=li or dd<24 or dd>230: continue
        e=np.linalg.eigh(np.cov((xz-c).T)+np.eye(2)*1e-6)[1][:,1];ang=np.arctan2(e[1],e[0]);pr=(xz-c)@rot(-ang).T
        hw,hd=(pr.max(0)-pr.min(0))/2;c=c+rot(ang)@((pr.max(0)+pr.min(0))/2)
        if hw<2 or hd<2: continue
        H=min(24,max(3.5,(v[:,1].max()-v[:,1].min())/vex*(1 if li else 1.6)))
        key=(li,int(ii//40));per.setdefault(key,[]).append([float(c[0]),float(c[1]),float(min(hw,22)),float(min(hd,14)),float(ang),float(H),float(dd),int(ii)])
    for l in per.values():
        l.sort(key=lambda b:b[6]);B+=l[:26]
print('pts',len(P),'grid',len(K),'bld',len(B),'climb',Y.max(),Y.min(),'alt top',alt[1].max(),'nonlocal min',)
near=tree.query_ball_point(P,22);bad=sum(1 for a,n in enumerate(near) if any(abs(b-a)>40 for b in n));print('overlap samples',bad)
b64=lambda x:base64.b64encode(x.tobytes()).decode()
# nearest route index per grid vertex for chunk assignment
data={'n':len(P),'cell':CELL,'legAt':int(len(world[0])),
 'p':b64(np.c_[P,Y].astype('<f4')),'snow':b64(np.where(leg==1,np.clip((Y+base-jump-850)/300,0,1),0).astype('<f4')),
 'gk':b64(K.astype('<i2')),'gy':b64(np.round(gy*10).astype('<i2')),'gc':b64((col*255).astype('u1')),'gi':b64((i//40).astype('<u2')),
 'b':[[round(b[0]),round(b[1]),round(b[2],1),round(b[3],1),round(b[4],2),round(b[5],1),b[7]] for b in B]}
open('/home/claude/t5yattime/web/side_data.js','w').write('// توليد tools/side_assets.py من ماب بني تامو والشريعة — لا تعدّل باليد\nvar SIDE_DATA='+json.dumps(data,separators=(',',':'))+';\n')
import json as J_,struct
d_=open('/mnt/user-data/uploads/b32aa413-maqam_echahid.glb','rb').read();n=struct.unpack('<I',d_[12:16])[0];j=J_.loads(d_[20:20+n]);bn=d_[28+n:]
def acc(k):
    a=j['accessors'][k];v=j['bufferViews'][a['bufferView']];nc={'SCALAR':1,'VEC3':3}[a['type']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
    size=np.dtype(t).itemsize*nc;st=v.get('byteStride',size);raw=np.frombuffer(bn,np.uint8,count=(a['count']-1)*st+size,offset=o)
    return np.stack([raw[i*st:i*st+size] for i in range(a['count'])]).view(t).reshape(a['count'],nc)
T=[]
for m in j['meshes']:
    for p in m['primitives']:
        V=acc(p['attributes']['POSITION']);I=acc(p['indices']).ravel();T.append(V[I])
T=np.vstack(T).astype(float);T[:,0]-=(T[:,0].max()+T[:,0].min())/2;T[:,2]-=(T[:,2].max()+T[:,2].min())/2
open('/home/claude/t5yattime/web/side_data.js','a').write('var MAQAM="'+b64(np.round(T*100).astype('<i2'))+'";\n')
