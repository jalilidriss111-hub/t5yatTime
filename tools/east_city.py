# طرقات حقيقية (1:1) حول المعالم. python3 tools/east_city.py [east|center]
# يولّد: web/city_data.js أو web/city_center_data.js، data/anchors.json، docs/<region>_roads_topdown.png
import sys,os,json,math,collections
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import pbf
REG=(sys.argv+['east'])[1]
N={};W=[]
for r in pbf.read(f'data/roads/{REG}_roads.osm.pbf'):
    if r[0]=='n':
        for i,a,o in zip(r[1],r[2],r[3]):N[i]=(a,o)
    else:W.append(r[1:])
LAT0=250
WIDTH={'motorway':11,'trunk':11,'primary':9,'secondary':8,'tertiary':7,'unclassified':6,'residential':6}
KIND=list(WIDTH)
# المفتاح، الاسم، خط العرض، الطول، الاتجاه (None = محور أكبر طريق)، المصدر
A=[['setif','عين الفوارة - سطيف',36.18944,5.40500,None,'en.wikipedia.org Ain_El_Fouara_Fountain'],
   ['bridge','جسر سيدي مسيد - قسنطينة',36.37302,6.61507,None,'OSM way "Pont Sidi-M\'Cid"'],
   ['mosque','مسجد الأمير عبد القادر - قسنطينة',36.34686,6.60328,221.8,'OSM relation (Overpass export)'],
   ['annaba','بازيليك القديس أوغستين - عنابة',36.88194,7.74472,None,'en.wikipedia.org Basilica_of_Saint_Augustine_(Annaba)']]
CA=[['blida','ساحة أول نوفمبر - البليدة',36.47004,2.82770,None,'geodatos.net Blida'],
   ['chiffa','مضيق الشفة - وادي القردة',36.39070,2.76430,None,'OSM RN 1 node in the Chiffa gorge'],
   ['medea','وسط المدية',36.2642,2.7539,None,'approximate town centre'],
   ['berrouaghia','وسط البرواقية',36.1350,2.9110,None,'approximate town centre'],
   ['bahbah','وسط حاسي بحبح',35.0723,3.0280,None,'approximate town centre'],
   ['djelfa','وسط الجلفة',34.67279,3.26300,None,'geodatos.net Djelfa'],
   ['bouira','وسط البويرة',36.3750,3.9000,None,'approximate town centre'],
   ['bordj','وسط برج بوعريريج',36.0732,4.7611,None,'approximate town centre']]
if REG=='center':A=CA
def local(a,p):return((p[1]-a[3])*111320*math.cos(math.radians(a[2])),(p[0]-a[2])*111320)
out={};anch=[]
for a in A:
    near=[]
    for wid,t,refs in W:
        p=[local(a,N[i]) for i in refs if i in N]
        if len(p)>1 and any(abs(x)<700 and abs(y)<700 for x,y in p):near.append((t,p))
    if a[4] is None:
        if a[0]=='bridge':
            t,p=next((t,p) for t,p in near if t.get('bridge') and 'Sidi' in t.get('name:fr',t.get('name','')))
            a[4]=(math.degrees(math.atan2(p[-1][1]-p[0][1],p[-1][0]-p[0][0]))+90)%360
        else:   # الاتجاه لي يخلي أكبر طول طرق على جهة اليمين
            def kept(h):
                c,s=math.cos(math.radians(h)),math.sin(math.radians(h));tot=0
                for t,p in near:
                    q=[(x*c+y*s,x*s-y*c+LAT0) for x,y in p]
                    tot+=sum(math.dist(u,v) for u,v in zip(q,q[1:]) if all(abs(i)<=420 and 60<=j<=620 for i,j in(u,v)))
                return tot
            def entry(h):   # بعد المدخل على أقرب طريق في أكبر شبكة
                c,s=math.cos(math.radians(h)),math.sin(math.radians(h));G=collections.defaultdict(set)
                for t,p in near:
                    q=[(round(x*c+y*s,1),round(x*s-y*c+LAT0,1)) for x,y in p]
                    for u,v in zip(q,q[1:]):
                        if all(abs(i)<=420 and 60<=j<=620 for i,j in(u,v)):G[u].add(v);G[v].add(u)
                seen=set();big=[]
                for n in G:
                    if n in seen:continue
                    cc=[n];seen.add(n)
                    for x in cc:
                        for y in G[x]:
                            if y not in seen:seen.add(y);cc.append(y)
                    if len(cc)>len(big):big=cc
                return min((math.hypot(u,v-48) for u,v in big),default=999)
            K={h:kept(h) for h in range(0,360,5)};m=max(K.values())
            a[4]=min((h for h in K if K[h]>=.65*m),key=lambda h:entry(h)-40*K[h]/m)
    th=math.radians(a[4]);c,s=math.cos(th),math.sin(th)
    uv=lambda p:(round(p[0]*c+p[1]*s,1),round(p[0]*s-p[1]*c+LAT0,1))
    inb=lambda q:abs(q[0])<=420 and 60<=q[1]<=620
    seg=[];cnt=collections.Counter();names=set();rb=0
    for t,p in near:
        k=t['highway'].replace('_link','');link=t['highway'].endswith('_link')
        q=[uv(x) for x in p];got=0
        for u,v in zip(q,q[1:]):
            if inb(u) and inb(v):seg.append([*u,*v,5 if link else WIDTH[k],KIND.index(k)]);got=1
        if got:
            cnt[t['highway']]+=1;rb+=t.get('junction')=='roundabout'
            if t.get('name'):names.add(t['name'])
    out[a[0]]=seg
    dmin=min(math.hypot((x[0]+x[2])/2,(x[1]+x[3])/2-LAT0) for x in seg)
    anch.append({'id':a[0],'name':a[1],'lat':a[2],'lon':a[3],'source':a[5],'heading_deg':round(a[4],1),
      'game':{'lateral_offset_m':LAT0,'entrance':{'type':'slip road + connector (not in OSM)','slip_width_m':8,'connector_width_m':9,'elevation_m':0,'height_limit_m':None}},
      'roads':{'segments':len(seg),'ways_by_type':dict(cnt),'roundabout_ways':rb,'named_streets':len(names),'nearest_road_to_anchor_m':round(dmin)}})
    print(a[0],len(seg),dict(cnt),'rb',rb,'near',round(dmin),'heading',round(a[4],1))
head="'use strict';\n// طرقات حقيقية 1:1 (%s) — © OpenStreetMap contributors (ODbL). مولّد بـ tools/east_city.py\n"%REG
js=json.dumps(out,separators=(',',':'))
if REG=='center':   # اتجاه بوابة البويرة ↔ البرواقية في إطار كل حي
    H={a[0]:a for a in A};lk={}
    for k,o in(('bouira','berrouaghia'),('berrouaghia','bouira')):
        x,y=local(H[k],(H[o][2],H[o][3]));th=math.radians(H[k][4]);c,s=math.cos(th),math.sin(th);u,v=x*c+y*s,x*s-y*c;L=math.hypot(u,v);lk[k]=[round(u/L,3),round(v/L,3)]
    tail=');\nwindow.CITYL='+json.dumps(lk,separators=(',',':'))+';'
open('web/city_data.js' if REG=='east' else 'web/city_center_data.js','w').write(head+('window.CITYD=' if REG=='east' else 'Object.assign(window.CITYD,')+js+(';' if REG=='east' else tail)+'\n')
for a in anch:a['region']=REG;a['route']='east' if a['id'] in('setif','bridge','mosque','annaba','bouira','bordj') else 'center'
old=json.load(open('data/anchors.json'))['anchors'] if os.path.exists('data/anchors.json') else []
anch=[dict(o,region=o.get('region','east'),route=o.get('route','east')) for o in old if o['id'] not in {a['id'] for a in anch}]+anch
json.dump({'attribution':'© OpenStreetMap contributors (ODbL)','anchors':anch},open('data/anchors.json','w'),ensure_ascii=False,indent=1)
# ---- الخريطة العلوية ----
COL={'motorway':(230,60,60),'trunk':(245,140,30),'primary':(235,200,40),'secondary':(60,160,70),'tertiary':(40,130,200),'unclassified':(150,150,150),'residential':(185,185,185)}
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
S=2400;la0,la1,lo0,lo1=(34.0,37.5,4.8,9.0) if REG=='east' else (34.0,37.5,1.0,4.8);H=int(S*(la1-la0)/((lo1-lo0)*math.cos(math.radians(36))))
img=Image.new('RGB',(S,H+1250),'white');d=ImageDraw.Draw(img)
P=lambda p:((p[1]-lo0)/(lo1-lo0)*S,(la1-p[0])/(la1-la0)*H)
order=KIND[::-1]
for k in order:
    wd={'motorway':5,'trunk':4,'primary':3,'secondary':2}.get(k,1)
    for _,t,refs in W:
        if t['highway'].replace('_link','')==k:
            p=[P(N[i]) for i in refs if i in N]
            if len(p)>1:d.line(p,fill=COL[k],width=wd)
def text(x,y,s,n=30):d.text((x,y),s,font=F(n),fill='black',stroke_width=4,stroke_fill='white')
TOWNS_E=[('سطيف',36.19,5.41),('العلمة',36.153,5.69),('قسنطينة',36.365,6.61),('سكيكدة',36.876,6.909),('عنابة',36.90,7.75),('قالمة',36.462,7.428),('باتنة',35.556,6.174),('جيجل',36.82,5.766),('سوق أهراس',36.286,7.951),('تبسة',35.404,8.12),('أم البواقي',35.875,7.113),('خنشلة',35.435,7.143)]
TOWNS_C=[('البليدة',36.47,2.828),('المدية',36.264,2.754),('البرواقية',36.135,2.911),('حاسي بحبح',35.072,3.028),('الجلفة',34.673,3.263),('البويرة',36.375,3.9),('برج بوعريريج',36.073,4.761),('الشلف',36.165,1.333),('عين الدفلى',36.264,1.968),('تيبازة',36.59,2.447),('العاصمة',36.753,3.059),('المسيلة',35.706,4.542),('تيزي وزو',36.712,4.046)]
for n,la,lo in (TOWNS_C if REG=='center' else TOWNS_E):
    x,y=P((la,lo));d.ellipse([x-7,y-7,x+7,y+7],fill='black');text(x+10,y-18,n)
for a in A:
    x,y=P((a[2],a[3]));d.rectangle([x-11,y-11,x+11,y+11],outline=(200,0,160),width=5)
for i,k in enumerate(KIND):
    d.rectangle([20,20+i*40,70,38+i*40],fill=COL[k]);text(85,10+i*40,k,26)
# تفاصيل كل مدخل
for n,a in enumerate(A):
    w=600;im=Image.new('RGB',(w,1200),'white');g=ImageDraw.Draw(im)
    Q=lambda u,v:(w/2+u*.68,1190-v*1.85*1.0) if False else (w/2+u*.7,440-(v-340)*.7+200)
    for x in sorted(out[a[0]],key=lambda x:-x[5]):g.line([Q(x[0],x[1]),Q(x[2],x[3])],fill=COL[KIND[x[5]]],width=max(2,int(x[4]*.7)))
    x,y=Q(0,LAT0);g.ellipse([x-9,y-9,x+9,y+9],fill=(200,0,160))
    e=Q(0,60);g.line([Q(0,24),e],fill=(200,0,160),width=4);g.text((e[0]+8,e[1]),'المدخل',font=F(22),fill=(200,0,160))
    g.line([Q(-420,0),Q(420,0)],fill=(40,40,40),width=10);g.text((10,Q(0,0)[1]+12),'الأوتوروت في اللعبة',font=F(20),fill='black')
    g.text((w-10,390),a[1],font=F(24),fill='black',anchor='ra');g.rectangle([0,380,w-1,939],outline='black')
    img.paste(im.crop((0,380,w,940)),(n%4*w,H+40+n//4*570))
img=img.crop((0,0,S,H+40+(len(A)+3)//4*570+10));os.makedirs('docs',exist_ok=True);img.save(f'docs/{REG}_roads_topdown.png',optimize=True)
