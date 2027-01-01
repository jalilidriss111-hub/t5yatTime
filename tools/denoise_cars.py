# تنعيم انعواجات هيكل 208 و Doblo مع الحفاظ على الحواف (bilateral normal filtering)
import json,base64,sys,numpy as np
from PIL import Image,ImageDraw
def dec(m):
    P=np.frombuffer(base64.b64decode(m['p']),np.int16).reshape(-1,3)/1000.
    I=np.frombuffer(base64.b64decode(m['i']),np.uint32 if m['w'] else np.uint16).astype(np.int64).reshape(-1,3)
    C=np.frombuffer(base64.b64decode(m['c']),np.uint8).reshape(-1,3)/255.
    return P,I,C
def norms(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);a=np.linalg.norm(n,axis=1)
    return n/(a[:,None]+1e-12),a/2
def denoise(P,I,it_n=8,it_v=12,sig=.35):
    _,first,inv=np.unique(np.round(P*500).astype(np.int64),axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    V=P[first].copy();V0=V.copy();T=inv[I]
    good=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])
    from scipy.sparse import csr_matrix
    F=len(T);A=csr_matrix((np.ones(F*3),(np.repeat(np.arange(F),3),T.ravel())),(F,len(V)))
    N2=(A@A.T).tocoo();a,b=N2.row,N2.col
    n,area=norms(V,T);f=n.copy()
    for _ in range(it_n):
        d=((f[a]-f[b])**2).sum(1);w=area[b]*np.exp(-d/(2*sig*sig))*good[b]
        s=np.zeros((F,3));np.add.at(s,a,f[b]*w[:,None]);f=s/(np.linalg.norm(s,axis=1)[:,None]+1e-12)
    # العجلات تبقى كما هي
    lock=(np.abs(V[:,0])>.55)&(V[:,1]<.72)&(np.abs(np.abs(V[:,2])-1.3)<.45)
    val=np.zeros(len(V));np.add.at(val,T[good].ravel(),1)
    for _ in range(it_v):
        c=V[T].mean(1);d=np.zeros_like(V)
        for k in range(3):
            h=(f*(c-V[T[:,k]])).sum(1)[:,None]*f
            np.add.at(d,T[good,k],h[good])
        V+=d/np.maximum(val,1)[:,None];V[lock]=V0[lock]
        m=V-V0;l=np.linalg.norm(m,axis=1);V=V0+m*np.minimum(1,.025/(l+1e-9))[:,None]
    return V[inv]
def render(P,I,C,path):
    W,H=900,420;img=Image.new('RGB',(W,H),(235,235,240));d=ImageDraw.Draw(img)
    a,e=.65,.22;R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);R=np.array([[1,0,0],[0,np.cos(e),-np.sin(e)],[0,np.sin(e),np.cos(e)]])@R
    Q=(P-[0,.7,0])@R.T;n,_=norms(Q,I);L=np.array([.4,.7,.6]);L=L/np.linalg.norm(L)
    sh=.35+.65*np.abs(n@L);sp=np.abs(n@L)**20*.35
    for t in np.argsort(Q[I][:,:,2].mean(1)):
        col=np.clip(C[I[t,0]]*sh[t]+sp[t],0,1)
        d.polygon([(W/2+x*180,H/2-y*180) for x,y,z in Q[I[t]]],fill=tuple((col*255).astype(int)))
    img.save(path)
def save(path,head,m,V,tail):
    m=dict(m,p=base64.b64encode(np.round(V*1000).astype(np.int16).tobytes()).decode())
    return m
for car in ('p208','doblo'):
    f=f'web/m/{car}.js';s=open(f).read();a=s.index('=')+1;b=s.rindex('}')+1;m=json.loads(s[a:b])
    P,I,C=dec(m);V=denoise(P,I)
    render(P,I,C,f'/tmp/sn_gen/{car}_a.png');render(V,I,C,f'/tmp/sn_gen/{car}_b.png')
    m['p']=base64.b64encode(np.round(V*1000).astype(np.int16).tobytes()).decode()
    open(f,'w').write(s[:a]+json.dumps(m,separators=(',',':'))+s[b:])
    print(car,len(I),np.abs(V-P).mean().round(4),np.abs(V-P).max().round(3))
