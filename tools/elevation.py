# علو الأرض حول المعالم: python3 tools/elevation.py [east|center|all]
# المصدر: Terrain Tiles على AWS (skadi/SRTM). يكتب data/elevation/<id>.json
import sys,json,math,gzip,struct,os,time,urllib.request
BASE='https://s3.amazonaws.com/elevation-tiles-prod/skadi'
HALF,STEP=800,20   # متر
tiles={}
def tile(la,lo):
    k=f"{'N' if la>=0 else 'S'}{abs(la):02d}{'E' if lo>=0 else 'W'}{abs(lo):03d}"
    if k not in tiles:
        url=f'{BASE}/{k[:3]}/{k}.hgt.gz';print('download',url)
        for t in range(5):
            try:raw=gzip.decompress(urllib.request.urlopen(url,timeout=120).read());break
            except Exception as e:
                if t==4:raise
                print('retry',e);time.sleep(20)
        tiles[k]=(raw,int(math.isqrt(len(raw)//2)))
    return tiles[k]
def height(lat,lon):
    la,lo=math.floor(lat),math.floor(lon);raw,n=tile(la,lo)
    x=(lon-lo)*(n-1);y=(la+1-lat)*(n-1);i,j=min(int(x),n-2),min(int(y),n-2)
    def v(a,b):
        h=struct.unpack_from('>h',raw,(b*n+a)*2)[0];return None if h==-32768 else h
    p=[v(i,j),v(i+1,j),v(i,j+1),v(i+1,j+1)];ok=[h for h in p if h is not None]
    if not ok:raise SystemExit(f'no data at {lat},{lon}')
    p=[sum(ok)/len(ok) if h is None else h for h in p];fx,fy=x-i,y-j
    return (p[0]*(1-fx)+p[1]*fx)*(1-fy)+(p[2]*(1-fx)+p[3]*fx)*fy
def main(reg):
    os.makedirs('data/elevation',exist_ok=True)
    # المدن الكاملة (5×5 كم) زيادة على أحياء المعالم
    cities=[{'id':'constantine_city','lat':36.3600,'lon':6.6090,'route':'east','half':2500,'step':25},
      {'id':'algiers','lat':36.770,'lon':3.055,'route':'east','half':2900,'step':25},
      {'id':'oran','lat':35.700,'lon':-0.640,'route':'east','half':2900,'step':25}]
    for a in json.load(open('data/anchors.json'))['anchors']+cities:
        HALF_,STEP_=a.get('half',HALF),a.get('step',STEP);m=HALF_//STEP_
        if reg!='all' and a.get('route','east')!=reg:continue
        kx=111320*math.cos(math.radians(a['lat']))
        # الصفوف من الجنوب للشمال، والأعمدة من الغرب للشرق
        h=[[round(height(a['lat']+r*STEP_/111320,a['lon']+c*STEP_/kx),1) for c in range(-m,m+1)] for r in range(-m,m+1)]
        flat=[v for r in h for v in r];print(a['id'],'min',min(flat),'max',max(flat))
        json.dump({'attribution':'Terrain Tiles (AWS Open Data, Mapzen): SRTM','id':a['id'],'lat':a['lat'],'lon':a['lon'],'step_m':STEP_,'half_m':HALF_,'rows':'south to north','heights_m':h},
                  open(f"data/elevation/{a['id']}.json",'w'),separators=(',',':'))
if __name__=='__main__':main((sys.argv+['east'])[1])
