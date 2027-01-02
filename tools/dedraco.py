# يفك ضغط Draco من ملف GLB (يلزمه draco_decoder من github.com/google/draco)
# python3 -I tools/dedraco.py in.glb out.glb /path/draco_decoder
import json,struct,sys,subprocess,tempfile,os,numpy as np
src,dst,dec=sys.argv[1:4]
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bin_=b[28+n:]
out=bytearray();views=[];accs=[]
def add(a,ct,ty):
    while len(out)%4:out.append(0)
    views.append({'buffer':0,'byteOffset':len(out),'byteLength':a.nbytes});out.extend(a.tobytes())
    accs.append({'bufferView':len(views)-1,'componentType':ct,'count':len(a),'type':ty});return len(accs)-1
with tempfile.TemporaryDirectory() as d:
    for m in j['meshes']:
        for p in m['primitives']:
            e=p['extensions']['KHR_draco_mesh_compression'];v=j['bufferViews'][e['bufferView']];o=v.get('byteOffset',0)
            open(d+'/a.drc','wb').write(bin_[o:o+v['byteLength']])
            subprocess.run([dec,'-i',d+'/a.drc','-o',d+'/a.obj'],check=True,stdout=subprocess.DEVNULL)
            V=[];F=[]
            for l in open(d+'/a.obj'):
                if l.startswith('v '):V.append(l.split()[1:4])
                elif l.startswith('f '):F.append([int(x.split('/')[0])-1 for x in l.split()[1:4]])
            p['attributes']={'POSITION':add(np.array(V,np.float32),5126,'VEC3')}
            p['indices']=add(np.array(F,np.uint32).ravel(),5125,'SCALAR');del p['extensions']
j['bufferViews']=views;j['accessors']=accs;j['buffers']=[{'byteLength':len(out)}]
for k in('extensionsUsed','extensionsRequired'):
    j[k]=[x for x in j.get(k,[]) if x!='KHR_draco_mesh_compression']
    if not j[k]:del j[k]
js=json.dumps(j).encode();js+=b' '*(-len(js)%4);out+=b'\0'*(-len(out)%4)
open(dst,'wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+out)
