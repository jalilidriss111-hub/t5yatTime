# مباني حقيقية (OSM) حول معالم الشرق: python3 tools/buildings.py  ->  web/city_buildings.js
import sys,os,json,math,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import pbf
LAT0=250;CAP=1500
AN={a['id']:a for a in json.load(open('data/anchors.json'))['anchors'] if a.get('region')=='east'}
N={};B={k:[] for k in AN}
PLD=json.loads(open('web/places_data.js').read().split('window.PLD=',1)[1].strip().rstrip(';'))
def box(p):return min(x for x,y in p),min(y for x,y in p),max(x for x,y in p),max(y for x,y in p)
OLD=[box(b['p']) for b in PLD['b']]+([box(PLD['m']['p'])] if PLD.get('m') else [])
def area(p):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
def simplify(p):
    q=[a for i,a in enumerate(p) if math.dist(a,p[i-1])>.8]
    i=0
    while len(q)>3 and i<len(q):
        a,b,c=q[i-1],q[i],q[(i+1)%len(q)]
        if abs(area([a,b,c]))*2/(math.dist(a,c) or 1)<.5:q.pop(i)
        else:i+=1
    return q
def ears(p):
    ix=list(range(len(p)));t=[];cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    while len(ix)>3:
        for i in range(len(ix)):
            a,b,c=ix[i-1],ix[i],ix[(i+1)%len(ix)]
            if cr(p[a],p[b],p[c])<=0:continue
            if any(cr(p[a],p[b],p[d])>=0 and cr(p[b],p[c],p[d])>=0 and cr(p[c],p[a],p[d])>=0 for d in ix if d not in(a,b,c)):continue
            t.append([a,b,c]);ix.pop(i);break
        else:break
    if len(ix)==3:t.append(ix)
    return t
def num(s):
    m=re.match(r'\s*(\d+(\.\d+)?)',s or '');return float(m.group(1)) if m else 0
for r in pbf.read('data/buildings/east_buildings.osm.pbf'):
    if r[0]=='n':
        for i,la,lo in zip(r[1],r[2],r[3]):
            if any(abs(la-a['lat'])<.008 and abs(lo-a['lon'])<.01 for a in AN.values()):N[i]=(la,lo)
        continue
    i,tags,refs=r[1:]
    if 'building' not in tags or len(refs)<4 or refs[0]!=refs[-1] or not all(x in N for x in refs):continue
    for k,a in AN.items():
        la,lo=N[refs[0]]
        if abs(la-a['lat'])>.008 or abs(lo-a['lon'])>.01:continue
        th=math.radians(a['heading_deg']);c,s=math.cos(th),math.sin(th);p=[]
        for x in refs[:-1]:
            e=(N[x][1]-a['lon'])*111320*math.cos(math.radians(a['lat']));n=(N[x][0]-a['lat'])*111320
            p.append((round(e*c+n*s,1),round(e*s-n*c+LAT0,1)))
        u=sum(x for x,y in p)/len(p);v=sum(y for x,y in p)/len(p)
        if abs(u)>420 or not 60<=v<=620:continue
        # بلاصة المعلم تبقى فارغة (راهو مرسوم وحدو)
        d=math.hypot(u,v-LAT0)
        if d<{'setif':18,'annaba':45,'bridge':20,'mosque':0}[k] or (k=='bridge' and abs(u)<12 and abs(v-LAT0)<70):continue
        if k=='mosque':
            x0,y0,x1,y1=box(p)
            if any(x0<X1+4 and x1>X0-4 and y0<Y1+4 and y1>Y0-4 for X0,Y0,X1,Y1 in OLD):continue
        p=simplify(p)
        if len(p)<3 or abs(area(p))<20:continue
        if area(p)<0:p.reverse()
        h=num(tags.get('height')) or num(tags.get('building:levels'))*3.1 or 3.1*(2+i%3 if abs(area(p))>60 else 1+i%2)
        B[k].append((abs(area(p)),[round(min(h,60),1),[x for q in p for x in q],[x for t in ears(p) for x in t]]))
out={}
for k,l in B.items():
    l.sort(key=lambda x:-x[0]);out[k]=[b for _,b in l[:CAP]];print(k,'found',len(l),'kept',len(out[k]))
open('web/city_buildings.js','w').write("'use strict';\n// مباني حقيقية 1:1 — © OpenStreetMap contributors (ODbL). مولّد بـ tools/buildings.py\nwindow.CITYB="+json.dumps(out,separators=(',',':'))+';\n')
