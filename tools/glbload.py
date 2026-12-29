# داخلية أي سيارة من موديلها: محاذاة مع موديل اللعبة، إيجاد المقود هندسيا، وإبقاء ما يُرى من عين السائق
import json,struct,io,base64,re,subprocess,os,sys,glob,numpy as np
from PIL import Image,ImageDraw
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
here='/home/claude/full/tools';U='/mnt/user-data/uploads/';N='/home/claude/full/new/'
def up(s):return glob.glob(U+'*'+s)[0]
SRC={'polo':up('polo_gti_2.glb'),'logan':up('renault_logan.glb'),'duster':up('renault_duster.glb'),'p208':up('peugeot_208_2017.glb'),'megane':up('megane_coupe.glb'),'golf7':up('golf_7..glb'),'clio':up('clio_rs_200.glb'),'rs3':up('rs3_sportback.glb'),'elantra':up('elantra_n.glb'),
 'a6':'/home/claude/full/a6/scene.gltf','octavia':N+'arch/2019_skoda_octavia_tsi_280.glb',**{k:N+k+'/scene.gltf' for k in ('hilux','master','tiguan','e50')}}
def load(path):
    b=open(path,'rb').read()
    if path.endswith('.glb'):n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bufs=[b[28+n:]]
    else:j=json.loads(b);bufs=[open(os.path.join(os.path.dirname(path),x['uri']),'rb').read() for x in j['buffers']]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];k=NC[a['type']];sz=np.dtype(t).itemsize
        st=v.get('byteStride',0) or k*sz;raw=np.frombuffer(bufs[v['buffer']],np.uint8,offset=v.get('byteOffset',0)+a.get('byteOffset',0),count=st*(a['count']-1)+k*sz)
        o=raw[(np.arange(a['count'])[:,None]*st+np.arange(k*sz)[None]).ravel()].view(t).reshape(a['count'],k)
        return o/np.iinfo(t).max if a.get('normalized') else o
    imgs={}
    def tex(ti):
        s=j['textures'][ti].get('source')
        if s is None:return None
        if s not in imgs:
            m=j['images'][s]
            try:
                if 'bufferView' in m:v=j['bufferViews'][m['bufferView']];o=v.get('byteOffset',0);d=bufs[v['buffer']][o:o+v['byteLength']]
                else:d=open(os.path.join(os.path.dirname(path),m['uri']),'rb').read()
                imgs[s]=np.array(Image.open(io.BytesIO(d)).convert('RGB').resize((512,512)),float)/255
            except Exception:imgs[s]=None
        return imgs[s]
    out=[]
    def walk(i,M):
        nd=j['nodes'][i]
        if 'matrix' in nd:L=np.array(nd['matrix'],float).reshape(4,4).T
        else:
            x,y,z,w=nd.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
            L=np.eye(4);L[:3,:3]=R*np.array(nd.get('scale',[1,1,1]));L[:3,3]=nd.get('translation',[0,0,0])
        W=M@L
        if 'mesh' in nd:
            mesh=j['meshes'][nd['mesh']];name=(mesh.get('name') or '')+' '+(nd.get('name') or '')
            for pr in mesh['primitives']:
                if pr.get('mode',4)!=4:continue
                P=acc(pr['attributes']['POSITION']).astype(float)@W[:3,:3].T+W[:3,3]
                T=(acc(pr['indices']).ravel().astype(np.int64) if 'indices' in pr else np.arange(len(P))).reshape(-1,3)
                m=j['materials'][pr['material']] if 'material' in pr else {};mn=m.get('name','')
                pbr=m.get('pbrMetallicRoughness',{});sg=m.get('extensions',{}).get('KHR_materials_pbrSpecularGlossiness',{})
                f=np.array(pbr.get('baseColorFactor',sg.get('diffuseFactor',[1,1,1,1])),float)
                if (m.get('alphaMode')=='BLEND' and f[3]<.9) or 'KHR_materials_transmission' in m.get('extensions',{}) or re.search('glass|window|vitre|vidro|verre|windscreen',mn,re.I):continue
                C=np.tile(f[:3]**(1/2.2),(len(T),1));tx=pbr.get('baseColorTexture',sg.get('diffuseTexture'))
                if tx and 'TEXCOORD_%d'%tx.get('texCoord',0) in pr['attributes']:
                    im=tex(tx['index'])
                    if im is not None:
                        uv=acc(pr['attributes']['TEXCOORD_%d'%tx.get('texCoord',0)]).astype(float)[T]
                        uv=np.stack([uv.mean(1),uv[:,0]*.6+uv[:,1]*.2+uv[:,2]*.2,uv[:,1]*.6+uv[:,0]*.2+uv[:,2]*.2,uv[:,2]*.6+uv[:,1]*.2+uv[:,0]*.2],1)%1
                        C=C*im[(uv[...,1]*511).astype(int),(uv[...,0]*511).astype(int)].mean(1)
                out.append((name+' '+mn,P,T,C))
        for c in nd.get('children',[]):walk(c,W)
    for r in j['scenes'][j.get('scene',0)]['nodes']:walk(r,np.eye(4))
    P_,T_,C_,N_,names=[],[],[],[],[];o=0
    for k,(n,P,T,C) in enumerate(out):P_.append(P);T_.append(T+o);C_.append(C);N_.append(np.full(len(T),k));names.append(n);o+=len(P)
    return np.vstack(P_),np.vstack(T_),np.vstack(C_),np.concatenate(N_),names
def simp(P,T,C,target,cell):
    q=np.round(P/cell).astype(np.int64);_,first,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);P=P[first];T=inv.ravel()[T]
    open('/tmp/si','wb').write(np.array([len(P),len(T)],np.int32).tobytes()+P.astype(np.float32).tobytes()+T.astype(np.int32).tobytes()+np.round(np.clip(C,0,1)*255).astype(np.uint8).tobytes())
    subprocess.run([here+'/simp_in','/tmp/si','/tmp/so',str(target),'nocull'],check=True,stderr=subprocess.DEVNULL)
    d=open('/tmp/so','rb').read();nv,nt=np.frombuffer(d,np.int32,2)
    return np.frombuffer(d,np.float32,nv*3,8).reshape(-1,3).astype(float),np.frombuffer(d,np.int32,nt*3,8+nv*12).reshape(-1,3).astype(np.int64),np.frombuffer(d,np.uint8,nt*3,8+nv*12+nt*12).reshape(-1,3)/255
def pack(V,t,c):
    cq=(np.clip(c,0,1)*31+.5).astype(np.int64);key=cq[:,0]*1024+cq[:,1]*32+cq[:,2]
    u,inv=np.unique((t*40000+key[:,None]).ravel(),return_inverse=True);vi=u//40000;col=u%40000
    rgb=np.stack([col//1024,(col//32)%32,col%32],1)*255//31;e=lambda a:base64.b64encode(a.tobytes()).decode();w=len(u)>65535
    return {'p':e(np.round(V[vi]*1000).astype(np.int16)),'c':e(rgb.astype(np.uint8)),'i':e(inv.astype(np.uint32 if w else np.uint16)),'w':int(w)}
