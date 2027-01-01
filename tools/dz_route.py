# يولّد web/dz_route.js من تصدير OpenStreetMap: python3 tools/dz_route.py <مجلد فيه gharb.json و wst.json>
import json,math,sys,heapq,numpy as np
K=111320;C=math.cos(math.radians(36));xy=lambda la,lo:(lo*K*C,la*K)
G={};P=[]
ID={}
def node(p):
    k=(round(p['lat'],6),round(p['lon'],6))
    if k not in ID:ID[k]=len(P);P.append(xy(*k));G[ID[k]]=[]
    return ID[k]
def link(a,b,w):
    d=math.dist(P[a],P[b]);G[a].append((b,d,w*d));G[b].append((a,d,w*d))
ends=[]
for f in('gharb','wst'):
    for e in json.load(open(f'{sys.argv[1]}/{f}.json'))['elements']:
        if e['type']!='way':continue
        w=1 if e['tags'].get('highway')=='motorway' else 1.8
        n=[node(p) for p in e['geometry']];ends+=[n[0],n[-1]]
        for a,b in zip(n,n[1:]):link(a,b,w)
# وصل الانقطاعات عند المحولات
X=np.array(P)
for a in set(ends):
    for b in np.nonzero(np.hypot(*(X-X[a]).T)<1200)[0]:
        if b!=a:link(a,int(b),12)
near=lambda la,lo:int(np.argmin(np.hypot(*(X-xy(la,lo)).T)))
def path(a,b):
    S={a};Q0=[a]
    while Q0:
        u=Q0.pop()
        for v,_,_w in G[u]:
            if v not in S:S.add(v);Q0.append(v)
    if b not in S:
        j=max(S,key=lambda i:-math.dist(P[i],P[b]));print("GAP",math.dist(P[j],P[b]),[P[j][1]/K,P[j][0]/K/C],[P[b][1]/K,P[b][0]/K/C])
    D={a:0};B={};Q=[(0,a)]
    while Q:
        d,u=heapq.heappop(Q)
        if u==b:break
        if d>D[u]:continue
        for v,_,w in G[u]:
            if d+w<D.get(v,1e18):D[v]=d+w;B[v]=u;heapq.heappush(Q,(d+w,v))
    r=[b]
    while r[-1]!=a:r.append(B[r[-1]])
    return r[::-1]
# حدود المقاطع (خط، طول): العاصمة ← وهران
W=[('blida',36.735,3.005),('aindefla',36.375,2.475),('chlef',36.215,1.700),('relizane',36.030,1.100),('mascara',35.700,0.200),(None,35.620,-0.440)]
SC=10;ids=[near(a,b) for _,a,b in W];pts=[];cut=[0]
for i in range(len(W)-1):
    r=path(ids[i],ids[i+1]);pts+=[P[j] for j in (r if not pts else r[1:])];cut.append(len(pts)-1)
Q=np.array(pts)/SC;s=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];L=s[-1];n=int(L/4)
u=np.arange(n+1)*4.0;x=np.interp(u,s,Q[:,0]);z=np.interp(u,s,Q[:,1])
def smooth(a,w):
    k=np.hanning(w);k/=k.sum();return np.convolve(np.pad(a,(w//2,w-1-w//2),'edge'),k,'valid')
chord=math.atan2(z[-1]-z[0],x[-1]-x[0])
h=np.unwrap(np.arctan2(np.gradient(z),np.gradient(x)))-chord;h-=round(float(np.median(h))/6.283185)*6.283185
h=np.clip(smooth(h,81),-1.2,1.2)
for i in range(1,len(h)):h[i]=h[i-1]+np.clip(h[i]-h[i-1],-4/550,4/550)   # نصف قطر ≥ 550 م
e=np.minimum(1,np.minimum(u,u[::-1])/500);h*=e*e*(3-2*e)
bounds=[float(s[i]) for i in cut]
segs={W[i][0]:[round(float(v),4) for v in h[(u>=bounds[i])&(u<bounds[i+1])]] for i in range(len(W)-1)}
towns=[]
for name,la,lo in[('بوفاريك',36.574,2.912),('العفرون',36.470,2.625),('خميس مليانة',36.261,2.221),('عين الدفلى',36.264,1.968),('العطاف',36.224,1.672),('الشلف',36.165,1.334),('وادي رهيو',35.961,0.919),('غليزان',35.737,0.556),('المحمدية',35.589,0.069),('سيق',35.529,-0.193)]:
    d=np.hypot(*(np.array(pts)-xy(la,lo)).T);j=int(np.argmin(d))
    rel=xy(la,lo);t=np.subtract(pts[min(j+3,len(pts)-1)],pts[max(j-3,0)]);side=1 if t[0]*(rel[1]-pts[j][1])-t[1]*(rel[0]-pts[j][0])<0 else -1
    i=max(k for k in range(len(W)-1) if bounds[k]<=s[j]);towns.append([W[i][0],int(s[j]-bounds[i]),side,name,round(float(d[j])/1000,1)])
open('web/dz_route.js','w').write("'use strict';\n// مولّد بـ tools/dz_route.py — شكل الطريق السيار الحقيقي بمقياس 1/10. © OpenStreetMap contributors (ODbL)\nwindow.DZR="+json.dumps({'segs':segs,'towns':towns},ensure_ascii=False,separators=(',',':'))+';\n')
print('len',round(L),{k:len(v)*4 for k,v in segs.items()},towns,'hmax',np.abs(h).max())
