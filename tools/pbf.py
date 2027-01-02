# قارئ صغير لملفات OSM PBF (بلا مكتبات): read(path, keep_node, keep_way)
import zlib,struct
def varint(b,i):
    r=s=0
    while True:
        c=b[i];i+=1;r|=(c&127)<<s;s+=7
        if c<128:return r,i
def fields(b):
    i=0;n=len(b)
    while i<n:
        k,i=varint(b,i);f,t=k>>3,k&7
        if t==0:v,i=varint(b,i)
        elif t==2:l,i=varint(b,i);v=b[i:i+l];i+=l
        elif t==5:v=b[i:i+4];i+=4
        else:v=b[i:i+8];i+=8
        yield f,v
def packed(b):
    i=0;out=[]
    while i<len(b):v,i=varint(b,i);out.append(v)
    return out
zz=lambda v:(v>>1)^-(v&1)
def blocks(path):
    with open(path,'rb') as fh:
        while True:
            h=fh.read(4)
            if len(h)<4:return
            hd=dict(fields(fh.read(struct.unpack('>I',h)[0])));blob=dict(fields(fh.read(hd[3])))
            if hd[1]==b'OSMData':yield blob[1] if 1 in blob else zlib.decompress(blob[3])
def read(path):
    """يولّد ('n',ids,lats,lons) للعقد و ('w',id,tags,refs) للطرق"""
    for data in blocks(path):
        groups=[];S=[];gran=100;latoff=lonoff=0
        for f,v in fields(data):
            if f==1:S=[x.decode('utf-8','replace') for k,x in fields(v) if k==1]
            elif f==2:groups.append(v)
            elif f==17:gran=v
            elif f==19:latoff=v
            elif f==20:lonoff=v
        for g in groups:
            for f,v in fields(g):
                if f==2:
                    d=dict(fields(v));a=b=c=0;I=[];La=[];Lo=[]
                    for x,y,z in zip(packed(d[1]),packed(d[8]),packed(d[9])):
                        a+=zz(x);b+=zz(y);c+=zz(z);I.append(a);La.append(1e-9*(latoff+gran*b));Lo.append(1e-9*(lonoff+gran*c))
                    yield 'n',I,La,Lo
                elif f==3:
                    d=dict(fields(v));tags={S[k]:S[x] for k,x in zip(packed(d.get(2,b'')),packed(d.get(3,b'')))}
                    r=0;refs=[]
                    for x in packed(d.get(8,b'')):r+=zz(x);refs.append(r)
                    yield 'w',d[1],tags,refs
