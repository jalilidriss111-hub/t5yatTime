# ملاعب وجنان وغابات وماء (OSM): python3 tools/green.py -> web/green_data.js
import sys,os,json,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import pbf
from buildings_lib import simplify,ears,area
def kind(t):
    l,u,n=t.get('leisure'),t.get('landuse'),t.get('natural')
    if l in('pitch','track'):return 0
    if l=='stadium':return 4
    if l in('park','garden','playground') or u in('grass','recreation_ground','meadow'):return 1
    if u=='forest' or n=='wood':return 2
    if n=='water':return 3
    if u=='cemetery':return 5
AN=[a for a in json.load(open('data/anchors.json'))['anchors']]
TLA,TLO,TR=36.3600,6.6090,2500
def near(la,lo):return (abs(la-TLA)<.03 and abs(lo-TLO)<.035) or any(abs(la-a['lat'])<.009 and abs(lo-a['lon'])<.011 for a in AN)
N={};W=[]
for reg in('east','center'):
    for r in pbf.read(f'data/green/{reg}_green.osm.pbf'):
        if r[0]=='n':
            for i,a,o in zip(r[1],r[2],r[3]):
                if near(a,o):N[i]=(a,o)
        elif kind(r[2]) is not None and len(r[3])>3 and r[3][0]==r[3][-1]:W.append((r[1],kind(r[2]),r[3]))
W=list({w[0]:w for w in W}.values())
def poly(pts,k):
    p=simplify([(round(x,1),round(y,1)) for x,y in pts])
    if len(p)<3 or abs(area(p))<40:return None
    if area(p)<0:p.reverse()
    t=ears(p)
    return [k,[v for q in p for v in q],[i for tr in t for i in tr]] if t else None
out={'town':[]};KX=111320*math.cos(math.radians(TLA))
for _,k,refs in W:
    if all(x in N for x in refs):
        p=[(-(N[x][1]-TLO)*KX,(N[x][0]-TLA)*111320) for x in refs[:-1]]
        if any(abs(x)<TR and abs(y)<TR for x,y in p):
            q=poly(p,k)
            if q:out['town'].append(q)
for a in AN:
    th=math.radians(a['heading_deg']);c,s=math.cos(th),math.sin(th);L=out[a['id']]=[]
    for _,k,refs in W:
        if not all(x in N for x in refs):continue
        p=[]
        for x in refs[:-1]:
            e=(N[x][1]-a['lon'])*111320*math.cos(math.radians(a['lat']));n=(N[x][0]-a['lat'])*111320
            p.append((e*c+n*s,e*s-n*c+250))
        u=sum(x for x,y in p)/len(p);v=sum(y for x,y in p)/len(p)
        if abs(u)<420 and 60<v<620:
            q=poly(p,k)
            if q:L.append(q)
for k,l in out.items():print(k,len(l),[sum(1 for q in l if q[0]==i) for i in range(6)])
open('web/green_data.js','w').write("'use strict';\n// © OpenStreetMap contributors (ODbL). مولّد بـ tools/green.py\nwindow.GREEN="+json.dumps(out,separators=(',',':'))+';\n')
