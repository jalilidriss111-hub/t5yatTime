import pickle,json,sys,numpy as np
sys.path.insert(0,'/tmp/nc');sys.path.insert(0,'/home/claude/full/tools')
import skin,conv
from conv import prep,pack
w='/home/claude/full/www/'
P,T,C,G=pickle.load(open('/tmp/nc/kia_raw.pkl','rb'));conv.load=lambda p:(P,T,C,G)
k=prep('k',3.6,True,targets=(34000,6000));pickle.dump(k,open('/tmp/nc/picanto.pkl','wb'))
s=open(w+'models_lo.js').read();lo=json.loads(s[s.index('=')+1:].rstrip(';\n '))
for i in ('picanto','doblo'):
    out=pickle.load(open(f'/tmp/nc/{i}.pkl','rb'))
    open(w+f'm/{i}.js','w').write('MODELS.%s=%s;'%(i,json.dumps(pack(*out[0]),separators=(',',':'))))
    lo[i]=pack(*out[1]);print(i,out[0][0].min(0).round(2),out[0][0].max(0).round(2))
open(w+'models_lo.js','w').write('const MODELS_LO='+json.dumps(lo,separators=(',',':'))+';')
def edit(f,a,b):
    t=open(w+f).read();assert t.count(a)==1,(f,a);open(w+f,'w').write(t.replace(a,b))
edit('data.js',"{id:'logan',","{id:'picanto',name:'Kia Picanto 2016 1.2',hp:86,kg:885,vmax:171,z100:11.4,drive:'F',grip:.90,stab:.42,turn:9.5,brake:.90,price:9000,tag:'خفيفة ورشيقة في المدينة، لا تثبت في السرعات العالية',bump:.7,R:.29,cyl:4,pitch:1.1},\n{id:'logan',")
edit('data.js',"{id:'p208',","{id:'doblo',name:'Fiat Doblò 2024 1.6 HDi',hp:92,kg:1400,vmax:163,z100:13.8,drive:'F',grip:.84,stab:.55,turn:4.0,brake:.84,price:32000,tag:'نفعية واسعة، عزم جيد وتميل في المنعطفات',R:.33,cyl:4,pitch:.72,tc:1},\n{id:'p208',")
edit('data.js'," polo:{h:"," picanto:{h:[.56,.82,.26,.15],t:[.65,.86,.14,.22],pf:.55,pr:.55},\n doblo:{h:[.66,.95,.26,.13],t:[.78,1.03,.11,.40],pf:.59,pr:.88},\n polo:{h:")
edit('physics.js'," polo:  {"," picanto:{lock:.66,turn:10.0,lat:1.12,v0:22,assist:.70,lean:1.4},\n doblo: {lock:.50,turn:3.8, lat:.90, v0:19,assist:.65,lean:2.2},\n polo:  {")
edit('cockpit.js',"HAVE=['golfr',","HAVE=['picanto','doblo','golfr',")
