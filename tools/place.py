# يولّد web/places_data.js من عناصر OSM (JSON) حول معلم: python3 tools/place.py <elements.json> web/places_data.js
# الإحداثيات بالمتر 1:1: u على طول الطريق، lat على اليمين
import json,math,sys
els=json.load(open(sys.argv[1]));la0,lo0=36.34686,6.60328;TH=math.radians(221.8);LAT0=170
def uv(x,y):return[round(x*math.cos(TH)+y*math.sin(TH),1),round(x*math.sin(TH)-y*math.cos(TH)+LAT0,1)]
def xy(p):return((p['lon']-lo0)*111320*math.cos(math.radians(la0)),(p['lat']-la0)*111320)
def ring(g):
    r=[uv(*xy(p)) for p in g]
    return r[:-1] if r[0]==r[-1] else r
def area(r):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2
def ears(r):
    I=list(range(len(r)));
    if area(r)<0:I.reverse()
    T=[];cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    while len(I)>3:
        for k in range(len(I)):
            i,j,l=I[k-1],I[k],I[(k+1)%len(I)];a,b,c=r[i],r[j],r[l]
            if cr(a,b,c)<=0:continue
            if any(min(cr(a,b,r[m]),cr(b,c,r[m]),cr(c,a,r[m]))>0 for m in I if m not in(i,j,l)):continue
            T.append([i,j,l]);del I[k];break
        else:break
    return T+[I[:3]]
inside=lambda r:all(62<v<430 for _,v in r) and abs(sum(u for u,_ in r)/len(r))<215
B=[];R=[];M=None
for e in els:
    t=e.get('tags',{})
    if e['type']=='relation':
        o=[ring(m['geometry']) for m in e['members'] if m['role']=='outer'][0];i=[ring(m['geometry']) for m in e['members'] if m['role']=='inner']
        M={'p':o,'t':ears(o),'in':i,'dome':uv(8,38),'min':[uv(-43,-62),uv(-3,-73)]}
    elif 'building' in t:
        r=ring(e['geometry'])
        if inside(r):B.append({'p':r,'t':ears(r),'h':round(int(float(t.get('building:levels',3)))*3.2,1),'m':t.get('amenity')=='place_of_worship'})
    elif 'highway' in t:
        w={'primary':9,'secondary':8,'tertiary':7,'residential':6,'service':4,'unclassified':5}.get(t['highway'].replace('_link',''),2.5)
        pts=[uv(*xy(p)) for p in e['geometry']]
        for a,b in zip(pts,pts[1:]):
            if all(60<p[1]<430 and abs(p[0])<225 for p in(a,b)):R.append(a+b+[w])
open(sys.argv[2],'w').write("'use strict';\n// حي مسجد الأمير عبد القادر (قسنطينة) 1:1 — © OpenStreetMap contributors (ODbL)\nwindow.PLD="+json.dumps({'b':B,'r':R,'m':M},separators=(',',':'))+';\n')
print('buildings',len(B),'road pieces',len(R),'mosque',M is not None)
