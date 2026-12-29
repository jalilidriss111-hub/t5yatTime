# الطيارة، اللوحة الإشهارية، ولافتات الطريق → www/extras_data.js
import sys;sys.path.insert(0,'/home/claude/full/tools')
from glbload import *
import pickle
def model(path,target,length=None,height=None,skip=None,cell=.02):
    P,T,C,N,names=load(path)
    if skip:
        k=~np.isin(N,[i for i,n in enumerate(names) if re.search(skip,n,re.I)]);T,C,N=T[k],C[k],N[k]
    V=P[np.unique(T)];lo,hi=V.min(0),V.max(0);ex=hi-lo
    s=length/max(ex[0],ex[2]) if length else height/ex[1]
    P=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*s
    return P,T,C,N,names,s
out={}
P,T,C,N,names,s=model(up('a330-200.glb'),5000,length=58.8,skip='heateffect|shadow')
q,t,c=simp(P,T,C,6000,.15);X=q
ex=np.ptp(X,axis=0);print('plane',ex.round(1),len(t))
if ex[0]>ex[2]*1.3: pass
# مقدمة الطيارة: الذيل هو الطرف الأعلى
zend=[X[X[:,2]>X[:,2].max()-7,1].max(),X[X[:,2]<X[:,2].min()+7,1].max()]
xend=[X[X[:,0]>X[:,0].max()-7,1].max(),X[X[:,0]<X[:,0].min()+7,1].max()]
print('tail heights z',zend,'x',xend)
def pk(V,t,c):
    V=V*.02;return pack(V,t,c)   # مقياس 1/50 حتى تسع القيم
out['plane']=pk(q,t,c)
P,T,C,N,names,s=model(up('single_sided_free.glb'),1500,height=11)
for i,n in enumerate(names):
    V=P[np.unique(T[N==i])] if (N==i).any() else None
    if V is not None:print(' ',n[:60],V.min(0).round(2),V.max(0).round(2))
q,t,c=simp(P,T,C,1400,.03);out['board']=pack(q,t,c)
signs=pickle.load(open('/tmp/signs.pkl','rb'));keys=list(signs)
pick=[76,96,97,98,79,153,155,158,166,167,180,163,51,54,34,35]
atlas=Image.new('RGBA',(512,512))
for k,i in enumerate(pick):atlas.paste(signs[keys[i]][0].resize((128,128),Image.LANCZOS),((k%4)*128,(k//4)*128))
b=io.BytesIO();atlas.save(b,'PNG',optimize=True);out['atlas']='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
open('/home/claude/full/www/extras_data.js','w').write('const XD='+json.dumps(out,separators=(',',':'))+';')
print(os.path.getsize('/home/claude/full/www/extras_data.js')//1024,'KB')
