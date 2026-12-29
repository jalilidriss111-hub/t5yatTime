# يحول صور web/ads إلى ads_data.js (لازم لـ APK/IPA لأن file:// يمنع قراءة الصور في WebGL)
import os,base64,json,sys
w=sys.argv[1] if len(sys.argv)>1 else 'web'
a=[]
for i in range(1,9):
    p=os.path.join(w,'ads','ad%d.jpg'%i)
    a.append('data:image/jpeg;base64,'+base64.b64encode(open(p,'rb').read()).decode() if os.path.exists(p) else None)
if any(a):open(os.path.join(w,'ads_data.js'),'w').write('const ADS_DATA='+json.dumps(a)+';')
