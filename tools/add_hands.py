#!/usr/bin/env python3
# يحول يدين GLB (بعظام) إلى web/m/hands.js: يد قابضة (grip) وكف مفتوح (open) لكل يد
# usage: python3 -I tools/add_hands.py <arms.glb> <web/m/hands.js>
import sys,json,struct,io,base64,math
import numpy as np
from PIL import Image
f=open(sys.argv[1],'rb').read();n=struct.unpack('<I',f[12:16])[0];j=json.loads(f[20:20+n]);BIN=f[28+n:]
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[a['componentType']]
    k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or k*t().itemsize
    raw=np.frombuffer(BIN,np.uint8,count=(a['count']-1)*st+k*t().itemsize,offset=o)
    r=np.stack([np.frombuffer(raw[x*st:x*st+k*t().itemsize].tobytes(),t) for x in range(a['count'])])
    if a.get('normalized'): r=r/float(np.iinfo(t).max)
    return r
N=j['nodes'];par={c:i for i,x in enumerate(N) for c in x.get('children',[])}
def local(x):
    if 'matrix' in x: return np.array(x['matrix']).reshape(4,4).T
    t=x.get('translation',[0,0,0]);qx,qy,qz,qw=x.get('rotation',[0,0,0,1]);s=x.get('scale',[1,1,1]);M=np.eye(4)
    M[:3,:3]=np.array([[1-2*(qy*qy+qz*qz),2*(qx*qy-qz*qw),2*(qx*qz+qy*qw)],[2*(qx*qy+qz*qw),1-2*(qx*qx+qz*qz),2*(qy*qz-qx*qw)],[2*(qx*qz-qy*qw),2*(qy*qz+qx*qw),1-2*(qx*qx+qy*qy)]])@np.diag(s);M[:3,3]=t;return M
G={}
def glob(i):
    if i not in G: G[i]=(glob(par[i]) if i in par else np.eye(4))@local(N[i])
    return G[i]
sk=j['skins'][0];J=sk['joints'];IBM=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
name={N[i].get('name','').rsplit('_',1)[0]:i for i in J}
pos=lambda nm:glob(name[nm])[:3,3]
nz=lambda v:v/np.linalg.norm(v)
def rot(c,a,th):
    a=nz(a);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);R=np.eye(3)+math.sin(th)*K+(1-math.cos(th))*K@K
    M=np.eye(4);M[:3,:3]=R;M[:3,3]=c-R@c;return M
prims={}
for m in j['meshes']:
    for p in m['primitives']:
        mat=j['materials'][p['material']];side=mat['name'][-1]
        tx=j['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source'];v=j['bufferViews'][j['images'][tx]['bufferView']]
        im=np.array(Image.open(io.BytesIO(BIN[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB').resize((1024,1024),Image.LANCZOS))
        A=p['attributes'];uv=acc(A['TEXCOORD_%d'%mat['pbrMetallicRoughness']['baseColorTexture'].get('texCoord',0)])
        col=im[(np.mod(uv[:,1],1)*1023).astype(int),(np.mod(uv[:,0],1)*1023).astype(int)]
        prims[side]=(acc(A['POSITION']),acc(A['JOINTS_0']).astype(int),acc(A['WEIGHTS_0']),acc(p['indices']).reshape(-1,3),col)
out={}
for side in 'RL':
    P,JI,W,I,C=prims[side];sfx='.'+side
    Ph=np.c_[P,np.ones(len(P))];B=np.array([glob(J[k])@IBM[k] for k in range(len(J))])
    bind=np.einsum('vk,vkab,vb->va',W,B[JI],Ph)/W.sum(1)[:,None]
    wr=pos('Hand'+sfx);F=nz(pos('Middle.01'+sfx)-wr);T=pos('Thumb.02'+sfx)-pos('Middle.Meta'+sfx);T=nz(T-F*(T@F))
    Z=-F;X=-T if side=='R' else T;Y=np.cross(Z,X);Y=nz(Y);X=np.cross(Y,Z)
    scale=.082/np.linalg.norm(pos('Middle.01'+sfx)-wr)
    for kind,pitch,ang,th in(('grip',30,(28,57,35),(6,14,20)),('open',4,(-20,-18,-12),(-4,0,0))):
        D={}
        def delta(i):
            if i in D: return D[i]
            d=delta(par[i]) if i in par else np.eye(4)
            nm=N[i].get('name','').rsplit('_',1)[0]
            if nm.endswith(sfx):
                base=nm[:-2];a=None
                for fg in('Index','Middle','Ring','Little'):
                    for k,s in enumerate(('.01','.02','.03')):
                        if base==fg+s:a=ang[k]
                for k,s in enumerate(('Thumb.01','Thumb.02','Thumb.03')):
                    if base==s:a=th[k]
                if a is not None: d=d@rot(glob(i)[:3,3],-X,math.radians(a))
                # الكف المفتوح: الإبهام يرجع لمستوى الكف، باش ما يدخلش فالمقود
                if kind=='open' and base=='Thumb.01':
                    u=nz(pos('Thumb.03'+sfx)-pos('Thumb.01'+sfx));t=nz(u-Y*(u@Y));ax=np.cross(u,t)
                    if np.linalg.norm(ax)>1e-5: d=d@rot(glob(i)[:3,3],ax,math.acos(min(1,u@t)))
            D[i]=d;return d
        M=np.array([delta(J[k]) for k in range(len(J))])
        v=np.einsum('vk,vkab,vb->va',W,M[JI],bind)[:,:3]/W.sum(1)[:,None]
        l=np.stack([(v-wr)@X,(v-wr)@Y,(v-wr)@Z],1)*scale
        a=math.radians(pitch);c,s=math.cos(a),math.sin(a)
        # رفع الأصابع (نحو +Y) حول المعصم
        y,z=l[:,1].copy(),l[:,2].copy();l[:,1]=y*c-z*s;l[:,2]=y*s+z*c
        l+=[0,-.018,.088]
        # نحتفظ باليد وشوية من المعصم
        hand=(((bind[:,:3]-wr)@F)*scale)>-.035
        tri=I[hand[I].all(1)];used=np.unique(tri);rm=np.zeros(len(P),int);rm[used]=np.arange(len(used))
        out[side+kind]={'p':base64.b64encode(np.round(l[used]*1e4).astype('<i2').tobytes()).decode(),
          'c':base64.b64encode(C[used].astype(np.uint8).tobytes()).decode(),
          'i':base64.b64encode(rm[tri].astype('<u2').tobytes()).decode()}
        print(side+kind,len(used),'v',len(tri),'t','bbox',l[used].min(0).round(3),l[used].max(0).round(3))
    # الساعد: من المعصم (z=0) حتى المرفق، ص=على طول الساعد، ع=ظهر اليد
    ev=pos('Forearm'+sfx)-wr;L=np.linalg.norm(ev);A=ev/L;Yf=nz(Y-A*(Y@A));Xf=np.cross(Yf,A)
    v=bind[:,:3]-wr;t=v@A;keep=(t*scale>-.02)&(t<L*1.04)
    tri=I[keep[I].all(1)];used=np.unique(tri);rm=np.zeros(len(P),int);rm[used]=np.arange(len(used))
    l=np.stack([v@Xf,v@Yf,t],1)*scale
    out[side+'fore']={'p':base64.b64encode(np.round(l[used]*1e4).astype('<i2').tobytes()).decode(),
      'c':base64.b64encode(C[used].astype(np.uint8).tobytes()).decode(),'i':base64.b64encode(rm[tri].astype('<u2').tobytes()).decode(),'len':round(float(L*scale),4)}
    print(side+'fore',len(used),'v',len(tri),'t','L',round(float(L*scale),3),'bbox',l[used].min(0).round(3),l[used].max(0).round(3))
out['skin']=[round(float(x)/255,3) for x in np.median(prims['R'][4],0)]
open(sys.argv[2],'w').write("// يدين من موديل Rigged FPS Arms (Quopsie, CC-BY-4.0) — مولد بـ tools/add_hands.py\nwindow.HANDS="+json.dumps(out,separators=(',',':'))+";\n")
print('skin',out['skin'])
