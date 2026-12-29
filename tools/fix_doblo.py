import numpy as np,pickle,sys
sys.path.insert(0,'/home/claude/full/tools');import conv
from conv import prep,pack
P,T,C,G=[np.load(f+'.npy') for f in 'PTCG']
c=P[T].mean(1)
def cyl(z,r,xm): return (np.abs(c[:,0])>xm)&(np.hypot(c[:,2]-z,c[:,1]-.325)<r)
zr,zf=-1.49,1.335
rear=cyl(zr,.338,.60); front=cyl(zf,.385,.56)&~((c[:,1]>.55)&(np.abs(c[:,0])>.88))
print('front removed',front.sum(),'rear copied',rear.sum())
nP=np.vstack([P,P+[0,0,zf-zr]]);T2=np.vstack([T[~front],T[rear]+len(P)]);C2=np.vstack([C[~front],C[rear]]);G2=np.concatenate([G[~front],G[rear]])
# ألوان نقية: نصنف كل مثلث ثم نأخذ أغلبية الجيران حتى يزول التبقيع
PAL=np.array([[.78,.77,.77],[.06,.06,.07],[.20,.23,.21],[.62,.05,.07]])
r,g,b=C2[:,0],C2[:,1],C2[:,2];L=C2.mean(1)
lab=np.where(L>.50,0,np.where(L<.17,1,2));lab=np.where((r>.3)&(r>g*1.8)&(r>b*1.6),3,lab)
_,w=np.unique(np.round(nP/.003).astype(np.int64),axis=0,return_inverse=True);W=w.ravel()[T2]
for it in range(14):
    H=np.zeros((W.max()+1,4))
    np.add.at(H,(W.ravel(),np.repeat(lab,3)),1)
    H/=H.sum(1,keepdims=True)+1e-9
    S=H[W].sum(1);S[:,3]*=1.25
    lab=S.argmax(1)
cen=nP[T2].mean(1)
lab=np.where((lab==2)&(cen[:,1]<1.1),0,lab)   # لا زجاج تحت حزام النوافذ
# الزجاج الخلفي بابان: يحدد هندسيا
rw=(cen[:,2]<-1.9)&(cen[:,1]>1.25)&(cen[:,1]<1.73)&(np.abs(cen[:,0])<.66)&(np.abs(cen[:,0])>.035)
lab[rw]=2
bm=(cen[:,2]<-1.9)&(cen[:,1]>.72)&(cen[:,1]<1.2)&(np.abs(cen[:,0])<.68)&~((cen[:,0]<-.05)&(cen[:,1]<1.02))
lab[bm]=0
C2=PAL[lab]
conv.load=lambda p:(nP,T2,C2,G2)
out=prep('d',4.4,False,targets=(34000,6000))
pickle.dump(out,open('doblo.pkl','wb'))
ex=open('prep.py').read();ex=ex[ex.index('def render'):ex.index('for i,path,L in [')]
from PIL import Image,ImageDraw;exec(ex)
render(*out[0],'doblo2.png')
