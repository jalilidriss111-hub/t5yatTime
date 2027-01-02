# قسنطينة كاملة 1:1 (الشمال فوق): python3 tools/town.py -> web/town_constantine.js
# الإحداثيات: x = غرب (ناقص الشرق) و z = الشمال، بالمتر من المركز
import sys,os,json,math,re,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import pbf
from buildings_lib import simplify,ears,area,num
LA,LO,R=36.3600,6.6090,2500;KX=111320*math.cos(math.radians(LA))
def xz(la,lo):return(round(-(lo-LO)*KX,1),round((la-LA)*111320,1))
inb=lambda p:abs(p[0])<=R and abs(p[1])<=R
W={'motorway':12,'trunk':11,'primary':10,'secondary':9,'tertiary':8,'unclassified':7,'residential':6.5};KIND=list(W)
def read(path,key):
    N={};out=[]
    for r in pbf.read(path):
        if r[0]=='n':
            for i,a,o in zip(r[1],r[2],r[3]):
                if abs(a-LA)<.03 and abs(o-LO)<.035:N[i]=xz(a,o)
        elif key in r[2]:out.append((r[2],r[3]))
    return N,out
N,ways=read('data/roads/east_roads.osm.pbf','highway')
roads=[];G=collections.defaultdict(set);main=set();bridge=None
for t,refs in ways:
    k=t['highway'].replace('_link','')
    if k not in W:continue
    w=6 if t['highway'].endswith('_link') else W[k]
    for a,b in zip(refs,refs[1:]):
        if a in N and b in N and inb(N[a]) and inb(N[b]):
            roads.append([*N[a],*N[b],w,KIND.index(k)]);G[a].add(b);G[b].add(a)
            if k in('motorway','trunk','primary'):main|={a,b}
    n=t.get('name:fr',t.get('name',''))
    if t.get('bridge') and 'Sidi' in n and refs[0] in N:bridge=[N[refs[0]],N[refs[-1]]]
seen=set();big=[]
for n in G:
    if n in seen:continue
    c=[n];seen.add(n)
    for x in c:
        for y in G[x]:
            if y not in seen:seen.add(y);c.append(y)
    if len(c)>len(big):big=c
# المدخل: أبعد طريق رئيسي في الجنوب
e=min((n for n in big if n in main),key=lambda n:N[n][1]);nb=max(G[e],key=lambda n:N[n][1])
N2,bw=read('data/buildings/east_buildings.osm.pbf','building')
pld=json.loads(open('web/places_data.js').read().split('window.PLD=',1)[1].strip().rstrip(';'))
# إطار حي المسجد (u,v) -> (x,z) تاع المدينة
an={a['id']:a for a in json.load(open('data/anchors.json'))['anchors']}['mosque'];th=math.radians(an['heading_deg']);c,s=math.cos(th),math.sin(th)
ax,az=xz(an['lat'],an['lon'])
def mq(q):
    u,v=q;v-=250;return(round(ax-(u*c+v*s),1),round(az+(u*s-v*c),1))
M=pld['m'];mosque={'p':[mq(q) for q in M['p']],'dome':mq(M['dome'][0] if isinstance(M['dome'][0],list) else M['dome']),'min':[mq(q) for q in M['min']]}
mp=mosque['p'];box=(min(x for x,z in mp),min(z for x,z in mp),max(x for x,z in mp),max(z for x,z in mp))
bld=[]
for t,refs in bw:
    if len(refs)<4 or refs[0]!=refs[-1] or not all(x in N2 for x in refs):continue
    p=simplify([N2[x] for x in refs[:-1]])
    if len(p)<3 or abs(area(p))<20 or not inb(p[0]):continue
    u=sum(x for x,z in p)/len(p);v=sum(z for x,z in p)/len(p)
    if box[0]<u<box[2] and box[1]<v<box[3]:continue
    if area(p)<0:p.reverse()
    h=num(t.get('height')) or num(t.get('building:levels'))*3.1 or 3.1*(2+len(bld)%3 if abs(area(p))>60 else 1+len(bld)%2)
    bld.append([round(min(h,60),1),[x for q in p for x in q],[x for tr in ears(p) for x in tr]])
data={'half':R,'roads':roads,'b':bld,'mosque':mosque,'bridge':bridge,'entry':[N[e],N[nb]]}
open('web/town_constantine.js','w').write("'use strict';\n// قسنطينة 1:1 — © OpenStreetMap contributors (ODbL). مولّد بـ tools/town.py\nwindow.TOWNDATA="+json.dumps(data,separators=(',',':'))+';\n')
print('roads',len(roads),'buildings',len(bld),'bridge',bridge,'entry',data['entry'])
