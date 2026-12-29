import json,struct,glob,io,base64,numpy as np
from PIL import Image
U='/mnt/user-data/uploads/'
def url(im,fmt):
    b=io.BytesIO();im.save(b,fmt,**({'quality':82} if fmt=='JPEG' else {'optimize':True}));return 'data:image/%s;base64,'%fmt.lower()+base64.b64encode(b.getvalue()).decode()
# الحشيش: حزمات جاهزة من الأطلس
a=Image.open('/tmp/gr/v/atlas.png').resize((1024,1024))
tuf=Image.new('RGBA',(1024,128))
for i,box in enumerate([(200,776,500,904),(600,772,840,880),(30,896,190,1012),(250,896,510,1012)]):
    c=a.crop(box).resize((256,128));tuf.paste(c,(i*256,0))
t=np.array(tuf);t[...,:3]=np.clip(t[...,:3]*np.array([1.25,1.45,1.1]),0,255);tuf=Image.fromarray(t)
# الشجرة: صورة جانبية من الموديل بشفافية الأوراق
b=open(glob.glob(U+'*tree_animate.glb')[0],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bb=b[28+n:]
CT={5123:np.uint16,5125:np.uint32,5126:np.float32,5121:np.uint8};NC={'SCALAR':1,'VEC2':2,'VEC3':3}
def acc(i):
    a_=j['accessors'][i];v=j['bufferViews'][a_['bufferView']];t=CT[a_['componentType']];k=NC[a_['type']];sz=np.dtype(t).itemsize;st=v.get('byteStride',0) or k*sz
    raw=np.frombuffer(bb,np.uint8,offset=v.get('byteOffset',0)+a_.get('byteOffset',0),count=st*(a_['count']-1)+k*sz)
    return raw[(np.arange(a_['count'])[:,None]*st+np.arange(k*sz)[None]).ravel()].view(t).reshape(a_['count'],k)
def img(i):
    v=j['bufferViews'][j['images'][i]['bufferView']];o=v.get('byteOffset',0);return np.array(Image.open(io.BytesIO(bb[o:o+v['byteLength']])).convert('RGBA'),float)
prims=[]
def walk(i,M):
    nd=j['nodes'][i]
    if 'matrix' in nd:L=np.array(nd['matrix'],float).reshape(4,4).T
    else:
        x,y,z,w=nd.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
        L=np.eye(4);L[:3,:3]=R*np.array(nd.get('scale',[1,1,1]));L[:3,3]=nd.get('translation',[0,0,0])
    W=M@L
    if 'mesh' in nd:
        for p in j['meshes'][nd['mesh']]['primitives']:
            P=acc(p['attributes']['POSITION']).astype(float)@W[:3,:3].T+W[:3,3];I=acc(p['indices']).ravel().reshape(-1,3).astype(int)
            m=j['materials'][p['material']];e=m.get('extensions',{}).get('KHR_materials_pbrSpecularGlossiness',{});tx=e.get('diffuseTexture') or m.get('pbrMetallicRoughness',{}).get('baseColorTexture')
            uv=acc(p['attributes']['TEXCOORD_%d'%(tx or {}).get('texCoord',0)]).astype(float)
            prims.append((m['name'],P,I,uv,img(j['textures'][tx['index']]['source']) if tx else None))
    for c in nd.get('children',[]):walk(c,W)
for r in j['scenes'][0]['nodes']:walk(r,np.eye(4))
A=np.vstack([p[1] for p in prims]);lo,hi=A.min(0),A.max(0);print('tree size',hi-lo,[p[0] for p in prims])
S=512;sc=(S-4)/max(hi[1]-lo[1],hi[0]-lo[0]);out=np.zeros((S,S,4));zb=np.full((S,S),-1e18)
for name,P,I,uv,tex in prims:
    X=(P[:,0]-(lo[0]+hi[0])/2)*sc+S/2;Y=S-2-(P[:,1]-lo[1])*sc;Z=P[:,2]
    for t in I:
        x,y=X[t],Y[t];x0,x1=int(max(0,x.min())),int(min(S-1,x.max()))+1;y0,y1=int(max(0,y.min())),int(min(S-1,y.max()))+1
        den=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(den)<1e-9:continue
        gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5)
        a0=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/den;a1=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/den;a2=1-a0-a1
        m=(a0>=0)&(a1>=0)&(a2>=0)
        if not m.any():continue
        z=a0*Z[t[0]]+a1*Z[t[1]]+a2*Z[t[2]]
        u=(a0*uv[t[0]][0]+a1*uv[t[1]][0]+a2*uv[t[2]][0])%1;v=(a0*uv[t[0]][1]+a1*uv[t[1]][1]+a2*uv[t[2]][1])%1
        col=tex[(v*(tex.shape[0]-1)).astype(int),(u*(tex.shape[1]-1)).astype(int)] if tex is not None else np.tile([90,70,45,255.],u.shape+(1,))
        ox,oy=gx.astype(int),gy.astype(int);m&=(z>zb[oy,ox])&(col[...,3]>100)
        zb[oy[m],ox[m]]=z[m];out[oy[m],ox[m],:3]=col[m][:,:3];out[oy[m],ox[m],3]=255
out[...,:3]=np.clip(out[...,:3]*1.25,0,255)
tree=Image.fromarray(out.astype(np.uint8),'RGBA')
g=Image.open(U+'fe05e5b9-image.jpg').convert('RGB');glass=g.crop((300,200,700,600)).resize((512,512))
open('/home/claude/full/www/oran_data.js','w').write('const OD='+json.dumps({'tree':url(tree,'PNG'),'grass':url(tuf,'PNG'),'glass':url(glass,'JPEG')})+';')
tree.save('/tmp/gr/v/tree.png');tuf.save('/tmp/gr/v/tuf.png')
