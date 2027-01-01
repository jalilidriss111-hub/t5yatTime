# مسار الشرق من خرائط OSM (motorway/trunk): العاصمة ← عنابة. الاستعمال: python3 -I tools/east.py wst.json chr9.json
import os,json,sys,math,heapq,numpy as np
G={};XY={}
for f in sys.argv[1:]:
    for e in json.load(open(f))['elements']:
        if e['type']!='way':continue
        w=1 if e['tags'].get('highway')=='motorway' else 1.5
        pts=[]
        for n,g in zip(e['nodes'],e['geometry']):
            XY[n]=(g['lon']*89.6,g['lat']*111.2);pts.append(n)
        for a,b in zip(pts,pts[1:]):
            d=math.dist(XY[a],XY[b])*w;G.setdefault(a,{})[b]=d;G.setdefault(b,{})[a]=d
# وصلات التقاطعات ما راهيش في الملف (motorway_link): نوصلو أطراف الطرق بأقرب نقطة
cell={}
for n,(x,y) in XY.items():cell.setdefault((int(x),int(y)),[]).append(n)
ends=[n for n in G if len(G[n])==1]
for n in ends:
    x,y=XY[n];R=3
    near_=[(math.dist(XY[n],XY[m]),m) for i in range(-R,R+1) for j in range(-R,R+1) for m in cell.get((int(x)+i,int(y)+j),[]) if m!=n and m not in G[n]]
    # أقرب نقاط من طرق أخرى (مع تفضيل القصيرة)
    seen=0
    for d,m in sorted(near_):
        if d>2.5:break
        if len(G[n])>6:break
        G[n][m]=G[m][n]=d*(1.5 if d<.4 else 4);seen+=1
        if seen>=5 and d>.4:break
def comp_big():
    seen=set();best=[]
    for n in G:
        if n in seen:continue
        st=[n];seen.add(n);c=[]
        while st:
            u=st.pop();c.append(u)
            for v in G[u]:
                if v not in seen:seen.add(v);st.append(v)
        if len(c)>len(best):best=c
    return best
B=comp_big()
def near(lat,lon):
    p=(lon*89.6,lat*111.2);n=min(B,key=lambda k:math.dist(XY[k],p));return n,math.dist(XY[n],p)
def path(a,b):
    D={a:0};P={};q=[(0,a)]
    while q:
        d,u=heapq.heappop(q)
        if u==b:break
        if d>D[u]:continue
        for v,w in G[u].items():
            if d+w<D.get(v,1e18):D[v]=d+w;P[v]=u;heapq.heappush(q,(d+w,v))
    r=[b]
    while r[-1]!=a:r.append(P[r[-1]])
    return r[::-1]
# المدن على الطريق (ROUTE=center للوسط)
C=[('algiers',36.715,3.21),('bouira',36.40,3.90),('bibans',36.22,4.42),('bordj',36.07,4.75),('setif',36.17,5.40),('eulma',36.14,5.69),('constantine',36.33,6.62),('skikda',36.74,6.95),('annaba',36.83,7.72)]
CENTER=os.environ.get('ROUTE')=='center'
if CENTER:C=[('algiers',36.715,3.10),('blida',36.50,2.83),('chiffa',36.40,2.74),('medea',36.26,2.76),('berrouaghia',36.13,2.91),('bahbah',35.08,3.03),('djelfa',34.70,3.25)]
N=[near(a,b) for _,a,b in C]
for (k,_,_),(n,d) in zip(C,N):print(k,'snap km',round(d,2),file=sys.stderr)
full=[];marks=[0]
for (a,_),(b,_) in zip(N,N[1:]):
    p=path(a,b);full+=p if not full else p[1:];marks.append(len(full)-1)
X=np.array([XY[n] for n in full]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]
s=np.arange(0,l[-1],.25);x=np.interp(s,l,X[:,0]);y=np.interp(s,l,X[:,1])
# تنعيم 4 كم ثم ضغط المسافة
k=17;sm=lambda a:np.convolve(np.pad(a,k,mode='reflect',reflect_type='odd'),np.ones(2*k+1)/(2*k+1),'valid')
x,y=sm(sm(x)),sm(sm(y))
head=np.unwrap(np.arctan2(np.diff(x),np.diff(y)))  # اتجاه البوصلة
GL=18000 if CENTER else 24000
SC=GL/l[-1]  # متر لعبة لكل كم حقيقي
G4=np.arange(0,l[-1]*SC,4)
psi=-np.interp(G4/SC,s[:-1],head);psi=(psi-psi[0])*.6
w=25;psi=np.convolve(np.pad(psi,w,mode='edge'),np.ones(2*w+1)/(2*w+1),'valid')
out={'psi':[round(float(v),3) for v in psi-psi[0]],'at':{c[0]:int(l[m]*SC) for c,m in zip(C,marks)}}
print('km',round(l[-1]),'game m',len(psi)*4,out['at'],'max turn/4m',round(float(np.abs(np.diff(psi)).max()),4),'range',psi.min().round(2),psi.max().round(2),file=sys.stderr)
open('web/center_data.js' if CENTER else 'web/east_data.js','w').write(('const CDATA=' if CENTER else 'const EDATA=')+json.dumps(out,separators=(',',':'))+';\n')
