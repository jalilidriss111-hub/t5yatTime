# العاصمة ووهران 1:1: python3 tools/town_city.py -> web/town_algiers.js و web/town_oran.js
import sys,os,json,math,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import pbf
from buildings_lib import simplify,ears,area,num
W={'motorway':12,'trunk':11,'primary':10,'secondary':9,'tertiary':8,'unclassified':7,'residential':6.5};KIND=list(W)
def kind(t):
    l,u,n=t.get('leisure'),t.get('landuse'),t.get('natural')
    if l in('pitch','track'):return 0
    if l=='stadium':return 4
    if l in('park','garden','playground') or u in('grass','recreation_ground','meadow'):return 1
    if u=='forest' or n=='wood':return 2
    if n=='water':return 3
    if u=='cemetery':return 5
for key,LA,LO in(('algiers',36.770,3.055),('oran',35.700,-0.640)):
    KX=111320*math.cos(math.radians(LA));N={};ways=[]
    for r in pbf.read(f'data/cities/{key}.osm.pbf'):
        if r[0]=='n':
            for i,a,o in zip(r[1],r[2],r[3]):N[i]=(round(-(o-LO)*KX,1),round((a-LA)*111320,1))
        else:ways.append((r[2],r[3]))
    inb=lambda p:abs(p[0])<=2800 and abs(p[1])<=2800
    roads=[];bld=[];green=[];sea=[];G=collections.defaultdict(set);main=set()
    for t,refs in ways:
        if not all(x in N for x in refs):refs=[x for x in refs if x in N]
        if len(refs)<2:continue
        k=t.get('highway','').replace('_link','')
        if k in W:
            for a,b in zip(refs,refs[1:]):
                if inb(N[a]) and inb(N[b]):
                    roads.append([*N[a],*N[b],6 if t['highway'].endswith('_link') else W[k],KIND.index(k)]);G[a].add(b);G[b].add(a)
                    if k in('primary','secondary','trunk'):main|={a,b}
            continue
        if t.get('natural')=='coastline':
            sea+=[[*N[a],*N[b]] for a,b in zip(refs,refs[1:]) if inb(N[a]) or inb(N[b])];continue
        if len(refs)<4 or refs[0]!=refs[-1]:continue
        p=simplify([N[x] for x in refs[:-1]])
        if len(p)<3 or abs(area(p))<20 or not inb(p[0]):continue
        if area(p)<0:p.reverse()
        tr=ears(p)
        if not tr:continue
        flat=[x for q in p for x in q];ix=[x for q in tr for x in q]
        if 'building' in t:
            h=num(t.get('height')) or num(t.get('building:levels'))*3.1 or 3.1*(3+len(bld)%3 if abs(area(p))>60 else 1+len(bld)%2)
            bld.append([round(min(h,60),1),flat,ix])
        elif kind(t) is not None:green.append([kind(t),flat,ix])
    seen=set();big=[]
    for n in G:
        if n in seen:continue
        c=[n];seen.add(n)
        for x in c:
            for y in G[x]:
                if y not in seen:seen.add(y);c.append(y)
        if len(c)>len(big):big=c
    # البداية: أقرب طريق رئيسي من المركز
    e=min((n for n in big if n in main),key=lambda n:math.hypot(*N[n]));nb=max(G[e],key=lambda n:math.dist(N[n],N[e]))
    d={'half':2900,'roads':roads,'b':bld,'green':green,'sea':sea,'mosque':None,'bridge':None,'entry':[N[e],N[nb]]}
    open(f'web/town_{key}.js','w').write(f"'use strict';\n// © OpenStreetMap contributors (ODbL). مولّد بـ tools/town_city.py\nwindow.TOWN_{key}="+json.dumps(d,separators=(',',':'))+';\n')
    print(key,'roads',len(roads),'buildings',len(bld),'green',len(green),'sea',len(sea),os.path.getsize(f'web/town_{key}.js')//1024,'KB')
