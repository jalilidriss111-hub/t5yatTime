# ثمان سيارات جديدة: من نواتج conv.prep (pickle في /tmp/nc8) إلى ملفات اللعبة
import pickle,json,sys
sys.path.insert(0,'/home/claude/full/tools')
from conv import pack
import os
w=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/web/'
IDS=['accent','passatb5','patrol','passatb8','zr1','lc500','g63','aventador']
J=lambda o:json.dumps(o,separators=(',',':'))
s=open(w+'models_lo.js').read().rstrip().rstrip(';');lo=json.loads(s[s.index('=')+1:])
for i in IDS:
    out=pickle.load(open(f'/tmp/nc8/{i}.pkl','rb'));open(w+f'm/{i}.js','w').write('MODELS.%s=%s;\n'%(i,J(pack(*out[0]))));lo[i]=pack(*out[1])
open(w+'models_lo.js','w').write('const MODELS_LO='+J(lo)+';')
def before(f,anchor,text):
    t=open(w+f).read();assert t.count(anchor)==1,(f,anchor);open(w+f,'w').write(t.replace(anchor,text+anchor))
def after(f,anchor,text):
    t=open(w+f).read();assert t.count(anchor)==1,(f,anchor);open(w+f,'w').write(t.replace(anchor,anchor+text))
def car(i,name,hp,kg,vmax,z,drv,grip,stab,turn,brake,price,tag,R,cyl,pitch,tc=0,extra=''):
    return f"{{id:'{i}',name:'{name}',hp:{hp},kg:{kg},vmax:{vmax},z100:{z},drive:'{drv}',grip:{grip},stab:{stab},turn:{turn},brake:{brake},price:{price},tag:'{tag}',R:{R},cyl:{cyl},pitch:{pitch}{',tc:1' if tc else ''}{extra}}},\n"
before('data.js',"{id:'logan',",
 car('accent','Hyundai Accent 1.5 CRDi',110,1125,176,11.5,'F',.90,.46,7.6,.88,14000,'خفيفة واقتصادية، رد بالك في السرعة العالية',.31,4,.8,1)+
 car('passatb5','Passat B5 1.9 TDI',130,1360,208,9.9,'F',.93,.78,5.8,.92,27000,'محرك صحيح وصوت الديازال، ثابتة في الأوتوروت',.33,4,.74,1)+
 car('patrol','Nissan Patrol 5.6 V8',400,2750,200,6.6,'A',.86,.52,3.4,.84,80000,'4x4 ثقيلة، تميل بزاف وقوية في التراب',.40,8,.62,0,',rough:1')+
 car('passatb8','Passat B8 2.0 TDI',150,1510,220,8.7,'F',1.02,.93,6.2,1.02,96000,'مريحة وثابتة، تاع الأوتوروت',.33,4,.76,1)+
 car('zr1','Corvette C6 ZR1',638,1520,330,3.4,'R',1.20,.62,9.2,1.16,173000,'كمبريسور يصفر، العجلات الخلفية تزلق بسهولة',.34,8,1.0,1,',bump:1')+
 car('lc500','Lexus LC 500',471,1955,270,4.7,'R',1.12,.88,7.4,1.10,200000,'V8 تنفس طبيعي، تبديل سلس',.35,8,1.05)+
 car('g63','Mercedes-AMG G63',585,2520,240,4.5,'A',.98,.55,4.4,1.00,300000,'V8 بيتوربو، ثقيلة ومركز ثقلها عالي',.39,8,.8,1)+
 car('aventador','Lamborghini Aventador LP700-4',700,1730,350,2.9,'A',1.28,.90,9.6,1.25,500000,'V12 شرس، تبديل عنيف ولاصقة في الأرض',.34,12,1.35))
# أشكال الأضواء: h/t = [البعد عن الوسط، الارتفاع، العرض، الارتفاع]
L={'accent':((.60,.67,.33,.14),(.64,.85,.22,.31),.47,.80),'passatb5':((.63,.71,.37,.12),(.66,.83,.22,.25),.45,.80),
'patrol':((.63,1.10,.42,.19),(.72,1.10,.13,.34),.78,.68),'passatb8':((.67,.71,.34,.14),(.57,.84,.42,.09),.39,.72),
'zr1':((.65,.63,.34,.13),(.62,.75,.30,.12),.42,.55),'lc500':((.60,.57,.38,.14),(.62,.73,.44,.08),.24,.55),
'g63':((.63,.88,.19,.19),(.70,.72,.27,.11),.65,.55),'aventador':((.68,.60,.28,.14),(.62,.77,.46,.09),.34,.59)}
after('data.js',"const LAMPS={\n",''.join(f" {i}:{{h:{list(h)},t:{list(t)},pf:{f},pr:{r}}},\n" for i,(h,t,f,r) in L.items()))
def sig(i,halo,fog,led_line):
    (hx,hy,hw,hh),(tx,ty,tw,th)=L[i][:2];r2=lambda v:round(v,3)
    box=lambda x,y,W,H:[[r2(x+W/2*a),r2(y+H/2*b)] for a,b in((-1,-.6),(-.6,-1),(.7,-1),(1,-.4),(1,.7),(.6,1),(-.8,1),(-1,.5))]
    p=[[r2(hx+hw*.12),hy,r2(min(hh*.3,.05))],[r2(hx-hw*.2),hy,r2(min(hh*.22,.036))]]
    d=[[[r2(hx-hw*.42),r2(hy+hh*.32)],[r2(hx+hw*.42),r2(hy+hh*.36)]]] if led_line else []
    if i=='g63':p=[[hx,hy,.06]];d=[[[r2(hx+.08*c),r2(hy+.08*s)] for c,s in((1,0),(.7,.7),(0,1),(-.7,.7),(-1,0),(-.7,-.7),(0,-1),(.7,-.7),(1,0))]]
    l=[[[r2(tx-tw*.4),r2(ty+th*.2)],[r2(tx+tw*.4),r2(ty+th*.2)]],[[r2(tx-tw*.35),r2(ty-th*.15)],[r2(tx+tw*.35),r2(ty-th*.15)]]]
    return f" {i}:{J(dict(halo=halo,h=box(hx,hy,hw,hh),d=d,p=p,t=box(tx,ty,tw,th),l=l,f=fog)).replace(chr(34),chr(39))},\n"
FOG={'accent':[.55,.34,.11,.07,'r'],'passatb5':[.62,.36,.12,.07,'r'],'patrol':[.66,.80,.11,.06,'r'],'passatb8':[.70,.41,.14,.06,'r'],
'zr1':[.72,.28,.13,.06,'r'],'lc500':[.64,.28,.07,.12,'r'],'g63':[.70,.48,.16,.07,'r'],'aventador':[.62,.28,.14,.06,'r']}
after('lamps.js',"const SIG={\n",''.join(sig(i,1 if i in('accent','passatb5','patrol') else 0,FOG[i],i not in('accent','passatb5','patrol','g63')) for i in IDS))
after('cars3d.js',"const LEDS={",'g63:1,passatb8:1,lc500:1,aventador:1,')
after('cars3d.js',"const YEARS={",'accent:4,passatb5:99,patrol:97,passatb8:19,zr1:10,lc500:21,g63:24,aventador:13,')
PH={'accent':(.60,7.6,.95,23,.75,1.5),'passatb5':(.52,5.8,1.10,25,.82,1.1),'patrol':(.46,3.4,.90,19,.60,2.4),'passatb8':(.54,6.4,1.32,30,.90,.75),
'zr1':(.58,9.4,1.55,30,.70,.5),'lc500':(.55,7.6,1.45,30,.88,.6),'g63':(.48,4.6,1.10,22,.68,2.1),'aventador':(.58,9.8,1.72,33,.88,.35)}
before('physics.js'," polo:  {",''.join(f" {i}: {{lock:{a},turn:{b},lat:{c},v0:{d},assist:{e},lean:{f}}},\n" for i,(a,b,c,d,e,f) in PH.items()))
after('gameplay.js',"const PRICE={",'accent:420000,passatb5:800000,patrol:2400000,passatb8:2900000,zr1:5200000,lc500:6000000,g63:9000000,aventador:15000000,')
