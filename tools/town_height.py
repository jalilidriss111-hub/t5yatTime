# ارتفاعات المدن (SRTM) -> web/town_<مدينة>_h.js
import json,base64,array
for k,src in(('town','constantine_city'),('algiers','algiers'),('oran','oran')):
    d=json.load(open(f'data/elevation/{src}.json'));h=d['heights_m']
    a=array.array('h',[int(round(max(-3,v)*10)) for r in h for v in r])
    open(f'web/town_{k}_h.js','w').write(f"'use strict';\n// {d['attribution']}. مولّد بـ tools/town_height.py\nwindow.TOWNH_{k}={{n:{len(h)},half:{d['half_m']},step:{d['step_m']},h:'{base64.b64encode(a.tobytes()).decode()}'}};\n")
    print(k,len(h),min(a)/10,max(a)/10)
