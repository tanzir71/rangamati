import urllib.request,os,time,concurrent.futures as cf,math
os.makedirs('raw/osm',exist_ok=True); os.makedirs('raw/dem',exist_ok=True)
H={'User-Agent':'rangamati-game-map/1.0 (tanziro.com)'}
def get(u,f,t=120):
    if os.path.exists(f): return 'have'
    for k in range(4):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=t).read(); open(f,'wb').write(d); return len(d)
        except urllib.error.HTTPError as e:
            if e.code==400: return 'big'
            time.sleep(3)
        except Exception as e: time.sleep(3)
    return 'fail'
def osm(a,b,c,d):
    f=f'raw/osm/{a:.3f}_{b:.3f}_{c:.3f}_{d:.3f}.osm'; r=get(f'https://api.openstreetmap.org/api/0.6/map?bbox={a:.4f},{b:.4f},{c:.4f},{d:.4f}',f)
    if r=='big':
        m,n=(a+c)/2,(b+d)/2
        for q in [(a,b,m,n),(m,b,c,n),(a,n,m,d),(m,n,c,d)]: osm(*q)
    else: print(f,r,flush=True)
# terrain
Z=12
def tx(lon): return int((lon+180)/360*2**Z)
def ty(lat): r=math.radians(lat); return int((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**Z)
T=[(x,y) for x in range(tx(91.95),tx(92.50)+1) for y in range(ty(23.03),ty(22.38)+1)]
with cf.ThreadPoolExecutor(8) as ex: print('dem',len(T),sum(1 for r in ex.map(lambda t:get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{t[0]}/{t[1]}.png',f'raw/dem/{t[0]}_{t[1]}.png'),T) if r!='fail'),flush=True)
import itertools
G=[(91.98+.13*i,22.40+.125*j) for i in range(4) for j in range(5)]
with cf.ThreadPoolExecutor(2) as ex: list(ex.map(lambda g:osm(g[0],g[1],g[0]+.13,g[1]+.125),G))
print('done')
