# يرسم وجه كل لافتة من الحزمة في صورة صغيرة
import json,struct,io,numpy as np,pickle
from PIL import Image,ImageDraw
b=open('/tmp/rs/road_signs_asset_pack__australian_american.glb','rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);buf=b[28+l:]
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3}
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];k=NC[a['type']];sz=np.dtype(t).itemsize;st=v.get('byteStride',0) or k*sz
    raw=np.frombuffer(buf,np.uint8,offset=v.get('byteOffset',0)+a.get('byteOffset',0),count=st*(a['count']-1)+k*sz)
    return raw[(np.arange(a['count'])[:,None]*st+np.arange(k*sz)[None]).ravel()].view(t).reshape(a['count'],k)
imgs=[]
for m in j['images']:
    v=j['bufferViews'][m['bufferView']];o=v.get('byteOffset',0);imgs.append(np.array(Image.open(io.BytesIO(buf[o:o+v['byteLength']])).convert('RGBA'),float))
out={}
def walk(i,M,top):
    nd=j['nodes'][i]
    if 'matrix' in nd:L=np.array(nd['matrix'],float).reshape(4,4).T
    else:
        x,y,z,w=nd.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
        L=np.eye(4);L[:3,:3]=R*np.array(nd.get('scale',[1,1,1]));L[:3,3]=nd.get('translation',[0,0,0])
    W=M@L;name=nd.get('name','')
    if name.startswith(('Sign','S_S10')):top=name
    if 'mesh' in nd and top:
        for p in j['meshes'][nd['mesh']]['primitives']:
            P=acc(p['attributes']['POSITION']).astype(float)@W[:3,:3].T+W[:3,3];I=acc(p['indices']).ravel().astype(int).reshape(-1,3)
            mt=j['materials'][p['material']];tx=mt.get('pbrMetallicRoughness',{}).get('baseColorTexture')
            uv=acc(p['attributes']['TEXCOORD_0']).astype(float) if tx else None
            out.setdefault(top,[]).append((P[I],uv[I] if tx else None,j['textures'][tx['index']]['source'] if tx else None,mt['pbrMetallicRoughness'].get('baseColorFactor',[.5,.5,.5,1])))
    for c in nd.get('children',[]):walk(c,W,top)
for r in j['scenes'][0]['nodes']:walk(r,np.eye(4),None)
def render(parts,side,S=128):
    V=np.vstack([p[0].reshape(-1,3) for p in parts]);lo,hi=V.min(0),V.max(0);ext=hi-lo
    n=int(np.argmin(ext));up=1;h=3-n-up
    size=max(ext[h],ext[up]);img=np.zeros((S,S,4));zb=np.full((S,S),-1e18)
    for T,UV,ti,col in parts:
        for k in range(len(T)):
            t=T[k];x=(t[:,h]-(lo[h]+hi[h])/2)/size*side+.5;y=.5-(t[:,up]-(lo[up]+hi[up])/2)/size;z=t[:,n]*side*(1 if n==2 else -1)
            X=x*(S-1);Y=y*(S-1);ar=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0])
            if abs(ar)<1e-9:continue
            x0,x1=max(0,int(X.min())),min(S-1,int(X.max())+1);y0,y1=max(0,int(Y.min())),min(S-1,int(Y.max())+1)
            gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1))
            a=((X[1]-gx)*(Y[2]-gy)-(X[2]-gx)*(Y[1]-gy))/ar;bb=((X[2]-gx)*(Y[0]-gy)-(X[0]-gx)*(Y[2]-gy))/ar;c=1-a-bb
            d=a*z[0]+bb*z[1]+c*z[2];ok=(a>=-.001)&(bb>=-.001)&(c>=-.001)&(d>zb[gy,gx])
            if not ok.any():continue
            if ti is not None:
                uv=(a[ok][:,None]*UV[k][0]+bb[ok][:,None]*UV[k][1]+c[ok][:,None]*UV[k][2])%1;im=imgs[ti]
                px=im[(uv[:,1]*(im.shape[0]-1)).astype(int),(uv[:,0]*(im.shape[1]-1)).astype(int)].copy();px[:,3]=255
            else:px=np.tile(np.array(col[:3]+[1])**np.array([.45,.45,.45,1])*255,(ok.sum(),1))
            img[gy[ok],gx[ok]]=px;zb[gy[ok],gx[ok]]=d[ok]
    return Image.fromarray(img.astype(np.uint8),'RGBA'),float(size)
res={}
for name,parts in out.items():
    a,s=render(parts,1);c,_=render(parts,-1)
    sat=lambda im:(lambda x:float(((x[...,:3].max(-1)-x[...,:3].min(-1))*(x[...,3]>0)).sum()+((x[...,:3].std(-1)>-1)&(x[...,:3].mean(-1)>200)&(x[...,3]>0)).sum()*60))(np.array(im,float))
    res[name]=(a if sat(a)>=sat(c) else c,s)
pickle.dump(res,open('/tmp/signs.pkl','wb'))
names=list(res);print(len(names))
sheet=Image.new('RGB',(16*100,((len(names)+15)//16)*100),(90,90,100));d=ImageDraw.Draw(sheet)
for i,n in enumerate(names):
    im=res[n][0].resize((96,96));sheet.paste(im,((i%16)*100,(i//16)*100),im);d.text(((i%16)*100+2,(i//16)*100+86),str(i),fill=(255,255,0))
sheet.save('/tmp/signsheet.png');print(sheet.size)
