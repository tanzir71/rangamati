import glob,json,xml.etree.ElementTree as ET
N={};W={};P=[]
for f in glob.glob('raw/osm/*.osm'):
    try: t=ET.parse(f).getroot()
    except Exception as e: print('bad',f,e); continue
    for e in t:
        if e.tag not in('node','way'): continue
        tg={x.get('k'):x.get('v') for x in e if x.tag=='tag'}
        if e.tag=='node':
            N[e.get('id')]=(float(e.get('lon')),float(e.get('lat')))
            if tg: P.append((e.get('id'),'n',tg))
        else: W[e.get('id')]=([x.get('ref') for x in e if x.tag=='nd'],tg)
keep=('place','tourism','amenity','leisure','historic','natural','waterway','man_made','power','shop','building','bridge','public_transport')
out=[];seen=set()
for i,_,tg in P:
    if i in seen: continue
    seen.add(i)
    if tg.get('name') or tg.get('name:en') or tg.get('amenity')in('fuel','ferry_terminal') or tg.get('waterway')in('waterfall','dam') or tg.get('natural')=='waterfall': out.append(dict(id='n'+i,lon=N[i][0],lat=N[i][1],t=tg))
roads=[]
for i,(r,tg) in W.items():
    pts=[N[q] for q in r if q in N]
    if not pts: continue
    if tg.get('highway') in('trunk','primary','secondary','tertiary','unclassified','residential','road'): roads.append(dict(id=i,hw=tg['highway'],name=tg.get('name:en') or tg.get('name'),ref=tg.get('ref'),bridge='bridge' in tg,nodes=r,pts=pts))
    if any(k in tg for k in keep) and (tg.get('name') or tg.get('name:en') or tg.get('amenity')=='fuel'): out.append(dict(id='w'+i,lon=sum(p[0] for p in pts)/len(pts),lat=sum(p[1] for p in pts)/len(pts),t=tg))
json.dump(out,open('raw/pois.json','w'),ensure_ascii=False); json.dump(roads,open('raw/roads.json','w'),ensure_ascii=False); print(len(out),'pois',len(roads),'roads')
